package com.careercraft.repository;

import com.careercraft.entity.JobDescription;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobDescriptionRepository extends JpaRepository<JobDescription, String> {
    void deleteAllByUserId(String userId);
}
