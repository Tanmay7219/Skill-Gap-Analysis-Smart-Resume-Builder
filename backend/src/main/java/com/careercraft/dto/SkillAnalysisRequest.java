package com.careercraft.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SkillAnalysisRequest(
        @Size(max = 36) String resumeId,
        @Size(max = 120) String targetRole,
        @Size(max = 180) String jobTitle,
        @Size(max = 180) String companyName,
        @NotBlank @Size(max = 40000) String jobDescription,
        @Size(max = 40000) String resumeText) {
}
