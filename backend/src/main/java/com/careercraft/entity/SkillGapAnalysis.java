package com.careercraft.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "skill_gap_analyses", indexes = {
        @Index(name = "analyses_owner_created_idx", columnList = "user_id,created_at")
})
public class SkillGapAnalysis {
    @Id
    @Column(length = 36, nullable = false, updatable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resume_id")
    private Resume resume;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_description_id", nullable = false)
    private JobDescription jobDescription;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "analysis_matched_skills",
            joinColumns = @JoinColumn(name = "analysis_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> matchedSkills = new HashSet<>();

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "analysis_missing_skills",
            joinColumns = @JoinColumn(name = "analysis_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> missingSkills = new HashSet<>();

    @Column(name = "match_percentage", nullable = false)
    private int matchPercentage;

    @Column(name = "target_role", length = 120, nullable = false)
    private String targetRole;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String recommendations;

    @Column(name = "format_checks", columnDefinition = "LONGTEXT")
    private String formatChecks;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected SkillGapAnalysis() {
    }

    public SkillGapAnalysis(
            String id,
            User user,
            Resume resume,
            JobDescription jobDescription,
            Set<Skill> matchedSkills,
            Set<Skill> missingSkills,
            int matchPercentage,
            String targetRole,
            String recommendations,
            String formatChecks) {
        this.id = id;
        this.user = user;
        this.resume = resume;
        this.jobDescription = jobDescription;
        this.matchedSkills = new HashSet<>(matchedSkills);
        this.missingSkills = new HashSet<>(missingSkills);
        this.matchPercentage = matchPercentage;
        this.targetRole = targetRole;
        this.recommendations = recommendations;
        this.formatChecks = formatChecks;
    }

    @PrePersist
    void onCreate() { createdAt = Instant.now(); }

    public String getId() { return id; }
    public User getUser() { return user; }
    public Resume getResume() { return resume; }
    public JobDescription getJobDescription() { return jobDescription; }
    public Set<Skill> getMatchedSkills() { return matchedSkills; }
    public Set<Skill> getMissingSkills() { return missingSkills; }
    public int getMatchPercentage() { return matchPercentage; }
    public String getTargetRole() { return targetRole; }
    public String getRecommendations() { return recommendations; }
    public String getFormatChecks() { return formatChecks; }
    public Instant getCreatedAt() { return createdAt; }
}
