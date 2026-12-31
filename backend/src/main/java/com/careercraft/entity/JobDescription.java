package com.careercraft.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "job_descriptions", indexes = {
        @Index(name = "job_descriptions_owner_idx", columnList = "user_id,created_at")
})
public class JobDescription {
    @Id
    @Column(length = 36, nullable = false, updatable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "job_title", length = 180, nullable = false)
    private String jobTitle;

    @Column(name = "company_name", length = 180, nullable = false)
    private String companyName;

    @Column(columnDefinition = "LONGTEXT", nullable = false)
    private String description;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "job_required_skills", joinColumns = @JoinColumn(name = "job_description_id"))
    @Column(name = "skill_name", length = 100, nullable = false)
    private Set<String> requiredSkills = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected JobDescription() {
    }

    public JobDescription(String id, User user, String jobTitle, String companyName, String description, Set<String> requiredSkills) {
        this.id = id;
        this.user = user;
        this.jobTitle = jobTitle;
        this.companyName = companyName;
        this.description = description;
        this.requiredSkills = new HashSet<>(requiredSkills);
    }

    @PrePersist
    void onCreate() { createdAt = Instant.now(); }

    public String getId() { return id; }
    public User getUser() { return user; }
    public String getJobTitle() { return jobTitle; }
    public String getCompanyName() { return companyName; }
    public String getDescription() { return description; }
    public Set<String> getRequiredSkills() { return requiredSkills; }
    public Instant getCreatedAt() { return createdAt; }
}
