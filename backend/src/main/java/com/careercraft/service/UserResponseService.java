package com.careercraft.service;

import com.careercraft.dto.UserResponse;
import com.careercraft.entity.User;
import com.careercraft.repository.SkillGapAnalysisRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class UserResponseService {
    private final SkillGapAnalysisRepository analysisRepository;

    public UserResponseService(SkillGapAnalysisRepository analysisRepository) {
        this.analysisRepository = analysisRepository;
    }

    public UserResponse from(User user) {
        List<String> skills = user.isTechnicalSkillsConfigured()
                ? user.getTechnicalSkills().stream().sorted().toList()
                : analysisRepository.findFirstByUserIdOrderByCreatedAtDesc(user.getId())
                        .map(analysis -> analysis.getMatchedSkills().stream()
                                .map(skill -> skill.getSkillName()).sorted().toList())
                        .orElseGet(List::of);
        return new UserResponse(
                user.getId(), user.getFullName(), user.getFullName(), user.getEmail(), user.getRole().name(),
                user.getUniversity(), user.getDegree(), user.getHeadline(), user.getCountry(), user.getState(),
                user.getCity(), user.getLocation(), skills, user.getCreatedAt());
    }
}
