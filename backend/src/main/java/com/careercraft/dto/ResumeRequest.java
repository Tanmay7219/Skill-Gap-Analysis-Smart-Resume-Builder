package com.careercraft.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record ResumeRequest(
        @JsonAlias("title") @Size(max = 180) String resumeTitle,
        @Size(max = 40) String template,
        @Size(max = 120) String headline,
        @JsonAlias("name") @Size(max = 100) String fullName,
        @Email @Size(max = 254) String email,
        @Size(max = 255) String location,
        JsonNode personalInformation,
        JsonNode summary,
        JsonNode education,
        JsonNode experience,
        JsonNode projects,
        JsonNode skills) {
}
