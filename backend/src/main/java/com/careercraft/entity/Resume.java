package com.careercraft.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "resumes", indexes = {
        @Index(name = "resumes_owner_updated_idx", columnList = "user_id,updated_at")
})
public class Resume {
    @Id
    @Column(length = 36, nullable = false, updatable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "resume_title", length = 180, nullable = false)
    private String resumeTitle;

    @Column(length = 40, nullable = false)
    private String template;

    @Column(length = 120, nullable = false)
    private String headline;

    @Column(length = 100, nullable = false)
    private String fullName;

    @Column(length = 254, nullable = false)
    private String email;

    @Column(length = 255, nullable = false)
    private String location;

    @Column(columnDefinition = "LONGTEXT")
    private String personalInformation;

    @Column(columnDefinition = "LONGTEXT")
    private String summary;

    @Column(columnDefinition = "LONGTEXT")
    private String education;

    @Column(columnDefinition = "LONGTEXT")
    private String experience;

    @Column(columnDefinition = "LONGTEXT")
    private String projects;

    @Column(columnDefinition = "LONGTEXT")
    private String skills;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Resume() {
    }

    public Resume(String id, User user) {
        this.id = id;
        this.user = user;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public User getUser() { return user; }
    public String getResumeTitle() { return resumeTitle; }
    public String getTemplate() { return template; }
    public String getHeadline() { return headline; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getLocation() { return location; }
    public String getPersonalInformation() { return personalInformation; }
    public String getSummary() { return summary; }
    public String getEducation() { return education; }
    public String getExperience() { return experience; }
    public String getProjects() { return projects; }
    public String getSkills() { return skills; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setResumeTitle(String resumeTitle) { this.resumeTitle = resumeTitle; }
    public void setTemplate(String template) { this.template = template; }
    public void setHeadline(String headline) { this.headline = headline; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public void setEmail(String email) { this.email = email; }
    public void setLocation(String location) { this.location = location; }
    public void setPersonalInformation(String personalInformation) { this.personalInformation = personalInformation; }
    public void setSummary(String summary) { this.summary = summary; }
    public void setEducation(String education) { this.education = education; }
    public void setExperience(String experience) { this.experience = experience; }
    public void setProjects(String projects) { this.projects = projects; }
    public void setSkills(String skills) { this.skills = skills; }
}
