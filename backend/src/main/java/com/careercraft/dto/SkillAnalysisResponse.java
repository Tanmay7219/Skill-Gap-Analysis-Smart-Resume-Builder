package com.careercraft.dto;

import com.careercraft.entity.SkillGapAnalysis;
import java.time.Instant;
import java.util.List;

public record SkillAnalysisResponse(
        String id,
        String resumeId,
        String jobDescriptionId,
        String jobTitle,
        String companyName,
        String targetRole,
        int score,
        int matchPercentage,
        List<String> keywords,
        List<String> matchedKeywords,
        List<String> missingKeywords,
        List<String> requiredSkills,
        List<String> matchedSkills,
        List<String> missingSkills,
        List<String> recommendations,
        List<String> suggestions,
        List<FormatCheckResponse> formatChecks,
        Instant createdAt) {

    public static SkillAnalysisResponse from(
            SkillGapAnalysis analysis,
            List<String> recommendations,
            List<FormatCheckResponse> formatChecks) {
        List<String> required = analysis.getJobDescription().getRequiredSkills().stream().sorted().toList();
        List<String> matched = analysis.getMatchedSkills().stream().map(skill -> skill.getSkillName()).sorted().toList();
        List<String> missing = analysis.getMissingSkills().stream().map(skill -> skill.getSkillName()).sorted().toList();
        return new SkillAnalysisResponse(
                analysis.getId(),
                analysis.getResume() == null ? null : analysis.getResume().getId(),
                analysis.getJobDescription().getId(),
                analysis.getJobDescription().getJobTitle(),
                analysis.getJobDescription().getCompanyName(),
                analysis.getTargetRole(),
                analysis.getMatchPercentage(),
                analysis.getMatchPercentage(),
                required,
                matched,
                missing,
                required,
                matched,
                missing,
                recommendations,
                recommendations,
                formatChecks,
                analysis.getCreatedAt());
    }
}
