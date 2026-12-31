package com.careercraft.dto;

import com.careercraft.entity.Resume;
import com.fasterxml.jackson.databind.JsonNode;
import java.time.Instant;

public record ResumeResponse(
        String id,
        String resumeTitle,
        String title,
        String template,
        String headline,
        String fullName,
        String name,
        String email,
        String location,
        JsonNode personalInformation,
        JsonNode summary,
        JsonNode education,
        JsonNode experience,
        JsonNode projects,
        JsonNode skills,
        Instant createdAt,
        Instant updatedAt) {

    public static ResumeResponse from(Resume resume, JsonNode personalInformation, JsonNode summary,
                                      JsonNode education, JsonNode experience, JsonNode projects, JsonNode skills) {
        return new ResumeResponse(
                resume.getId(),
                resume.getResumeTitle(),
                resume.getResumeTitle(),
                resume.getTemplate(),
                resume.getHeadline(),
                resume.getFullName(),
                resume.getFullName(),
                resume.getEmail(),
                resume.getLocation(),
                personalInformation,
                summary,
                education,
                experience,
                projects,
                skills,
                resume.getCreatedAt(),
                resume.getUpdatedAt());
    }
}
