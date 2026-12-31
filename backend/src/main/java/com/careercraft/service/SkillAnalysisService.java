package com.careercraft.service;

import com.careercraft.dto.SkillAnalysisRequest;
import com.careercraft.dto.SkillAnalysisResponse;
import com.careercraft.dto.FormatCheckResponse;
import com.careercraft.entity.JobDescription;
import com.careercraft.entity.Resume;
import com.careercraft.entity.Skill;
import com.careercraft.entity.SkillGapAnalysis;
import com.careercraft.entity.User;
import com.careercraft.exception.ApiException;
import com.careercraft.repository.JobDescriptionRepository;
import com.careercraft.repository.SkillGapAnalysisRepository;
import com.careercraft.repository.SkillRepository;
import com.careercraft.repository.UserRepository;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Arrays;
import java.util.Locale;
import java.util.ArrayList;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SkillAnalysisService {
    private static final List<String> SKILL_CATALOG = List.of(
            "JavaScript", "TypeScript", "Java", "Python", "C#", ".NET", "C++", "Go", "Rust", "PHP", "Ruby",
            "React", "Node.js", "Express", "Next.js", "Angular", "Vue", "HTML", "CSS", "Tailwind",
            "SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "REST API", "GraphQL",
            "Spring Boot", "Spring Security", "Microservices", "Docker", "Kubernetes",
            "AWS", "Azure", "Google Cloud", "Terraform", "Jenkins", "CI/CD", "Linux", "Git",
            "Machine Learning", "TensorFlow", "PyTorch", "Pandas", "Data Analysis", "Data Visualization",
            "Power BI", "Tableau", "Excel", "Cybersecurity", "Figma", "Agile", "Scrum",
            "Jest", "Playwright", "Selenium", "Testing", "Swift", "Kotlin", "Android", "iOS");

    private final UserRepository userRepository;
    private final JobDescriptionRepository jobDescriptionRepository;
    private final SkillRepository skillRepository;
    private final SkillGapAnalysisRepository analysisRepository;
    private final ResumeService resumeService;
    private final JsonValueCodec jsonValueCodec;

    public SkillAnalysisService(
            UserRepository userRepository,
            JobDescriptionRepository jobDescriptionRepository,
            SkillRepository skillRepository,
            SkillGapAnalysisRepository analysisRepository,
            ResumeService resumeService,
            JsonValueCodec jsonValueCodec) {
        this.userRepository = userRepository;
        this.jobDescriptionRepository = jobDescriptionRepository;
        this.skillRepository = skillRepository;
        this.analysisRepository = analysisRepository;
        this.resumeService = resumeService;
        this.jsonValueCodec = jsonValueCodec;
    }

    @Transactional
    public SkillAnalysisResponse analyze(String userId, SkillAnalysisRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));
        Resume resume = request.resumeId() == null || request.resumeId().isBlank()
                ? null
                : resumeService.requireOwnedResume(userId, request.resumeId());
        String candidateText = resume == null ? request.resumeText() : resumeService.resumeText(resume);
        if (candidateText == null || candidateText.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Choose a saved resume with content or provide readable resume text.");
        }

        String jobText = request.jobDescription();
        String role = nonBlank(request.targetRole(), user.getHeadline());
        String normalizedJob = normalize(jobText + " " + role);
        String normalizedCandidate = normalize(candidateText);
        List<String> requiredNames = SKILL_CATALOG.stream()
                .filter(skill -> containsNormalized(normalizedJob, skill))
                .toList();
        List<String> matchedNames = requiredNames.stream()
                .filter(skill -> containsNormalized(normalizedCandidate, skill))
                .toList();
        List<String> missingNames = requiredNames.stream()
                .filter(skill -> !matchedNames.contains(skill))
                .toList();
        int matchPercentage = requiredNames.isEmpty()
                ? 0
                : Math.round((float) matchedNames.size() * 100 / requiredNames.size());
        List<String> recommendations = missingNames.stream()
                .map(skill -> "Practice " + skill + " in a focused project, then describe your contribution with measurable impact.")
                .toList();
        if (recommendations.isEmpty()) {
            recommendations = List.of("No catalog skill gaps were detected. Tailor your experience to the role's responsibilities.");
        }

        JobDescription jobDescription = jobDescriptionRepository.save(new JobDescription(
                UUID.randomUUID().toString(),
                user,
                nonBlank(request.jobTitle(), role),
                nonBlank(request.companyName(), ""),
                jobText,
                new LinkedHashSet<>(requiredNames)));
        Set<Skill> matchedSkills = matchedNames.stream().map(this::getOrCreateSkill).collect(java.util.stream.Collectors.toSet());
        Set<Skill> missingSkills = missingNames.stream().map(this::getOrCreateSkill).collect(java.util.stream.Collectors.toSet());
        SkillGapAnalysis analysis = analysisRepository.save(new SkillGapAnalysis(
                UUID.randomUUID().toString(), user, resume, jobDescription, matchedSkills, missingSkills,
                matchPercentage, role, jsonValueCodec.toJson(recommendations),
                jsonValueCodec.toJson(formatChecks(candidateText))));
        return toResponse(analysis);
    }

    @Transactional(readOnly = true)
    public List<SkillAnalysisResponse> history(String userId) {
        return analysisRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> recommendations(String userId) {
        return analysisRepository.findFirstByUserIdOrderByCreatedAtDesc(userId)
                .map(this::readRecommendations)
                .orElseGet(List::of);
    }

    private Skill getOrCreateSkill(String skillName) {
        return skillRepository.findBySkillNameIgnoreCase(skillName)
                .orElseGet(() -> skillRepository.save(new Skill(skillName, categoryFor(skillName))));
    }

    private SkillAnalysisResponse toResponse(SkillGapAnalysis analysis) {
        return SkillAnalysisResponse.from(
                analysis,
                readRecommendations(analysis),
                readFormatChecks(analysis));
    }

    private List<FormatCheckResponse> readFormatChecks(SkillGapAnalysis analysis) {
        if (analysis.getFormatChecks() == null || analysis.getFormatChecks().isBlank()) return List.of();
        return Arrays.asList(jsonValueCodec.fromJson(analysis.getFormatChecks(), FormatCheckResponse[].class));
    }

    private List<String> readRecommendations(SkillGapAnalysis analysis) {
        String[] recommendations = jsonValueCodec.fromJson(analysis.getRecommendations(), String[].class);
        return recommendations == null ? List.of() : Arrays.asList(recommendations);
    }

    private String categoryFor(String skill) {
        return switch (skill) {
            case "React", "Angular", "Vue", "HTML", "CSS", "Tailwind", "Figma" -> "Frontend";
            case "MySQL", "PostgreSQL", "MongoDB", "Redis", "SQL" -> "Database";
            case "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Terraform", "Jenkins", "CI/CD", "Linux" -> "Cloud and DevOps";
            case "Machine Learning", "TensorFlow", "PyTorch", "Pandas", "Data Analysis", "Data Visualization", "Power BI", "Tableau" -> "Data";
            default -> "Programming and Engineering";
        };
    }

    private String normalize(String text) {
        return " " + text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9+#]+", " ").trim().replaceAll("\\s+", " ") + " ";
    }

    private boolean containsNormalized(String normalizedText, String term) {
        return normalizedText.contains(normalize(term));
    }

    private String nonBlank(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.trim();
    }

    private List<FormatCheckResponse> formatChecks(String resumeText) {
        List<FormatCheckResponse> checks = new ArrayList<>();
        checks.add(new FormatCheckResponse("Contact details",
                Pattern.compile("[\\w.+-]+@[\\w.-]+\\.[a-z]{2,}", Pattern.CASE_INSENSITIVE).matcher(resumeText).find()
                        || Pattern.compile("\\b\\d{7,}\\b").matcher(resumeText).find()));
        checks.add(new FormatCheckResponse("Professional summary",
                Pattern.compile("\\b(summary|objective|profile)\\b", Pattern.CASE_INSENSITIVE).matcher(resumeText).find()));
        checks.add(new FormatCheckResponse("Experience or projects",
                Pattern.compile("\\b(experience|employment|projects|work history)\\b", Pattern.CASE_INSENSITIVE).matcher(resumeText).find()));
        checks.add(new FormatCheckResponse("Education",
                Pattern.compile("\\b(education|university|degree|certifications)\\b", Pattern.CASE_INSENSITIVE).matcher(resumeText).find()));
        checks.add(new FormatCheckResponse("Skills section",
                Pattern.compile("\\b(skills|technologies|competencies)\\b", Pattern.CASE_INSENSITIVE).matcher(resumeText).find()));
        return checks;
    }
}
