package com.careercraft.service;

import com.careercraft.dto.ResumeRequest;
import com.careercraft.dto.ResumeResponse;
import com.careercraft.entity.Resume;
import com.careercraft.entity.User;
import com.careercraft.exception.ApiException;
import com.careercraft.repository.ResumeRepository;
import com.careercraft.repository.SkillGapAnalysisRepository;
import com.careercraft.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ResumeService {
    private final ResumeRepository resumeRepository;
    private final SkillGapAnalysisRepository analysisRepository;
    private final UserRepository userRepository;
    private final JsonValueCodec jsonValueCodec;

    public ResumeService(
            ResumeRepository resumeRepository,
            SkillGapAnalysisRepository analysisRepository,
            UserRepository userRepository,
            JsonValueCodec jsonValueCodec) {
        this.resumeRepository = resumeRepository;
        this.analysisRepository = analysisRepository;
        this.userRepository = userRepository;
        this.jsonValueCodec = jsonValueCodec;
    }

    @Transactional
    public ResumeResponse create(String userId, ResumeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));
        Resume resume = new Resume(UUID.randomUUID().toString(), user);
        apply(resume, request, user);
        return toResponse(resumeRepository.save(resume));
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> list(String userId) {
        return resumeRepository.findAllByUserIdOrderByUpdatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResumeResponse get(String userId, String resumeId) {
        return toResponse(requireOwnedResume(userId, resumeId));
    }

    @Transactional
    public ResumeResponse update(String userId, String resumeId, ResumeRequest request) {
        Resume resume = requireOwnedResume(userId, resumeId);
        User user = resume.getUser();
        apply(resume, request, user);
        return toResponse(resumeRepository.save(resume));
    }

    @Transactional
    public void delete(String userId, String resumeId) {
        Resume resume = requireOwnedResume(userId, resumeId);
        analysisRepository.deleteAllByResumeIdAndUserId(resumeId, userId);
        resumeRepository.delete(resume);
    }

    @Transactional(readOnly = true)
    public Resume requireOwnedResume(String userId, String resumeId) {
        return resumeRepository.findByIdAndUserId(resumeId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Resume not found in this account."));
    }

    public String resumeText(Resume resume) {
        return String.join("\n",
                value(resume.getPersonalInformation()),
                value(resume.getHeadline()),
                value(resume.getSummary()),
                value(resume.getSkills()),
                value(resume.getEducation()),
                value(resume.getExperience()),
                value(resume.getProjects())).trim();
    }

    private void apply(Resume resume, ResumeRequest request, User user) {
        resume.setResumeTitle(nonBlank(request.resumeTitle(), user.getHeadline()));
        resume.setTemplate(nonBlank(request.template(), "Technical"));
        resume.setHeadline(nonBlank(request.headline(), user.getHeadline()));
        resume.setFullName(nonBlank(request.fullName(), user.getFullName()));
        resume.setEmail(nonBlank(request.email(), user.getEmail()));
        resume.setLocation(nonBlank(request.location(), user.getLocation()));
        resume.setPersonalInformation(jsonValueCodec.toStorage(request.personalInformation()));
        resume.setSummary(jsonValueCodec.toStorage(request.summary()));
        resume.setEducation(jsonValueCodec.toStorage(request.education()));
        resume.setExperience(jsonValueCodec.toStorage(request.experience()));
        resume.setProjects(jsonValueCodec.toStorage(request.projects()));
        resume.setSkills(jsonValueCodec.toStorage(request.skills()));
    }

    private ResumeResponse toResponse(Resume resume) {
        return ResumeResponse.from(
                resume,
                jsonValueCodec.fromStorage(resume.getPersonalInformation()),
                jsonValueCodec.fromStorage(resume.getSummary()),
                jsonValueCodec.fromStorage(resume.getEducation()),
                jsonValueCodec.fromStorage(resume.getExperience()),
                jsonValueCodec.fromStorage(resume.getProjects()),
                jsonValueCodec.fromStorage(resume.getSkills()));
    }

    private String nonBlank(String value, String fallback) {
        return value == null || value.isBlank() ? (fallback == null ? "" : fallback) : value.trim();
    }

    private String value(String value) {
        return value == null ? "" : value;
    }
}
