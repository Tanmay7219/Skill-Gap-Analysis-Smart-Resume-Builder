package com.careercraft.repository;

import com.careercraft.entity.SkillGapAnalysis;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SkillGapAnalysisRepository extends JpaRepository<SkillGapAnalysis, String> {
    List<SkillGapAnalysis> findAllByUserIdOrderByCreatedAtDesc(String userId);
    Optional<SkillGapAnalysis> findFirstByUserIdOrderByCreatedAtDesc(String userId);
    void deleteAllByUserId(String userId);
    void deleteAllByResumeIdAndUserId(String resumeId, String userId);
}
