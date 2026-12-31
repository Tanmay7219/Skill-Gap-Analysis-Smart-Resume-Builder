package com.careercraft;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.mock.web.MockMultipartFile;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CareerCraftApiIntegrationTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registrationResumeAnalysisOwnershipAndLogoutWorkEndToEnd() throws Exception {
        String email = "career-" + System.nanoTime() + "@example.test";
        String firstToken = register("First User", email);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Duplicate\",\"email\":\"" + email + "\",\"password\":\"long-password-123\"}"))
                .andExpect(status().isConflict());

        MvcResult createResume = mockMvc.perform(post("/api/resumes")
                        .header("Authorization", bearer(firstToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Java Full Stack Developer",
                                  "template": "Technical",
                                  "name": "First User",
                                  "email": "%s",
                                  "headline": "Java Full Stack Developer",
                                  "summary": "Backend engineer",
                                  "skills": "Java, Spring Boot, MySQL",
                                  "education": "BSc Computer Science",
                                  "experience": "Built REST services"
                                }
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andExpect(jsonPath("$.title").value("Java Full Stack Developer"))
                .andReturn();
        String resumeId = readJson(createResume).get("id").asText();

        mockMvc.perform(get("/api/resumes").header("Authorization", bearer(firstToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(resumeId));

        mockMvc.perform(post("/api/skills/analyze")
                        .header("Authorization", bearer(firstToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "resumeId": "%s",
                                  "targetRole": "Java Full Stack Developer",
                                  "jobTitle": "Backend Engineer",
                                  "companyName": "Example Company",
                                  "jobDescription": "Requires Java, Spring Boot, MySQL, Docker."
                                }
                                """.formatted(resumeId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matchPercentage").value(75))
                .andExpect(jsonPath("$.missingSkills[0]").value("Docker"))
                .andExpect(jsonPath("$.formatChecks.length()").value(5))
                .andExpect(jsonPath("$.suggestions").isArray());

        mockMvc.perform(get("/api/skills/history").header("Authorization", bearer(firstToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].resumeId").value(resumeId));

        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/auth/preferences")
                        .header("Authorization", bearer(firstToken))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"weeklyDigest\":false,\"atsScoreAlerts\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weeklyDigest").value(false))
                .andExpect(jsonPath("$.atsScoreAlerts").value(true));

        mockMvc.perform(get("/api/auth/preferences").header("Authorization", bearer(firstToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weeklyDigest").value(false));

        String secondToken = register("Second User", "other-" + System.nanoTime() + "@example.test");
        mockMvc.perform(get("/api/resumes/" + resumeId).header("Authorization", bearer(secondToken)))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/resumes/" + resumeId).header("Authorization", bearer(firstToken)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/resumes/" + resumeId).header("Authorization", bearer(firstToken)))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/auth/logout").header("Authorization", bearer(firstToken)))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(firstToken)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void privateEndpointsRejectRequestsWithoutJwt() throws Exception {
        mockMvc.perform(get("/api/resumes"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Authentication is required."));

        mockMvc.perform(multipart("/api/resumes/extract-doc")
                        .file(new MockMultipartFile("file", "resume.doc", "application/msword", new byte[] {1})))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void legacyDocExtractionRejectsUnsupportedAndInvalidFiles() throws Exception {
        String token = register("Document User", "document-" + System.nanoTime() + "@example.test");

        mockMvc.perform(multipart("/api/resumes/extract-doc")
                        .file(new MockMultipartFile("file", "resume.pdf", "application/pdf", new byte[] {1}))
                        .header("Authorization", bearer(token)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Choose a legacy .doc file for server-side extraction."));

        mockMvc.perform(multipart("/api/resumes/extract-doc")
                        .file(new MockMultipartFile("file", "resume.doc", "application/msword", new byte[] {1}))
                        .header("Authorization", bearer(token)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(
                        "Could not read this DOC file. Choose a valid Word document."));
    }

    @Test
    void profileUpdatePersistsTechnicalSkillsAndReturnsUserDirectly() throws Exception {
        String email = "profile-" + System.nanoTime() + "@example.test";
        String token = register("Profile User", email);

        mockMvc.perform(put("/api/auth/me")
                        .header("Authorization", bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Profile User",
                                  "email": "%s",
                                  "university": "Example University",
                                  "degree": "BSc Computer Science",
                                  "headline": "Platform Engineer",
                                  "country": "United States",
                                  "skills": ["Java", "Docker"]
                                }
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user").doesNotExist())
                .andExpect(jsonPath("$.headline").value("Platform Engineer"))
                .andExpect(jsonPath("$.skills[0]").value("Docker"))
                .andExpect(jsonPath("$.skills[1]").value("Java"));

        mockMvc.perform(get("/api/auth/me").header("Authorization", bearer(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skills[0]").value("Docker"))
                .andExpect(jsonPath("$.skills[1]").value("Java"));
    }

    @Test
    void loopbackFrontendOriginCanMakeLoginRequests() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .header("Origin", "http://127.0.0.1:5173")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"unknown@example.test","password":"long-password-123","remember":true}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:5173"))
                .andExpect(jsonPath("$.message").value("Email or password is incorrect."));
    }

    private String register(String fullName, String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegistrationBody(fullName, email, "long-password-123"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.password").doesNotExist())
                .andReturn();
        return readJson(result).get("token").asText();
    }

    private JsonNode readJson(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }

    private record RegistrationBody(String name, String email, String password) {
    }
}
