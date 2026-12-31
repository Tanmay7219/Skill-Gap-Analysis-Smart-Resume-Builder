package com.careercraft.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "users_email_idx", columnList = "email", unique = true),
        @Index(name = "users_google_sub_idx", columnList = "google_sub", unique = true)
})
public class User {
    @Id
    @Column(length = 36, nullable = false, updatable = false)
    private String id;

    @Column(name = "full_name", length = 100, nullable = false)
    private String fullName;

    @Column(length = 254, nullable = false, unique = true)
    private String email;

    @Column(name = "password_hash", length = 100)
    private String passwordHash;

    @Column(name = "google_sub", length = 255, unique = true)
    private String googleSub;

    @Enumerated(EnumType.STRING)
    @Column(length = 16, nullable = false)
    private UserRole role = UserRole.USER;

    @Column(length = 200)
    private String university = "";

    @Column(length = 120)
    private String degree = "";

    @Column(length = 120, nullable = false)
    private String headline = "Software Engineer";

    @Column(length = 100, nullable = false)
    private String country = "United States";

    @Column(length = 100, nullable = false)
    private String state = "";

    @Column(length = 100, nullable = false)
    private String city = "";

    @Column(length = 255, nullable = false)
    private String location = "";

    @ElementCollection
    @CollectionTable(name = "user_technical_skills", joinColumns = @JoinColumn(name = "user_id"))
    @Column(name = "skill_name", length = 80, nullable = false)
    private Set<String> technicalSkills = new HashSet<>();

    @Column(name = "technical_skills_configured", nullable = false, columnDefinition = "boolean default false")
    private boolean technicalSkillsConfigured;

    @Column(name = "weekly_digest", nullable = false, columnDefinition = "boolean default true")
    private boolean weeklyDigest = true;

    @Column(name = "ats_score_alerts", nullable = false, columnDefinition = "boolean default true")
    private boolean atsScoreAlerts = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected User() {
    }

    public User(String id, String fullName, String email, String passwordHash) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.passwordHash = passwordHash;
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
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getGoogleSub() { return googleSub; }
    public UserRole getRole() { return role; }
    public String getUniversity() { return university; }
    public String getDegree() { return degree; }
    public String getHeadline() { return headline; }
    public String getCountry() { return country; }
    public String getState() { return state; }
    public String getCity() { return city; }
    public String getLocation() { return location; }
    public Set<String> getTechnicalSkills() { return technicalSkills; }
    public boolean isTechnicalSkillsConfigured() { return technicalSkillsConfigured; }
    public boolean isWeeklyDigest() { return weeklyDigest; }
    public boolean isAtsScoreAlerts() { return atsScoreAlerts; }
    public Instant getCreatedAt() { return createdAt; }

    public void setFullName(String fullName) { this.fullName = fullName; }
    public void setEmail(String email) { this.email = email; }
    public void setGoogleSub(String googleSub) { this.googleSub = googleSub; }
    public void setUniversity(String university) { this.university = university; }
    public void setDegree(String degree) { this.degree = degree; }
    public void setHeadline(String headline) { this.headline = headline; }
    public void setCountry(String country) { this.country = country; }
    public void setState(String state) { this.state = state; }
    public void setCity(String city) { this.city = city; }
    public void setLocation(String location) { this.location = location; }
    public void setTechnicalSkills(Set<String> technicalSkills) {
        this.technicalSkills.clear();
        this.technicalSkills.addAll(technicalSkills);
    }
    public void setTechnicalSkillsConfigured(boolean technicalSkillsConfigured) {
        this.technicalSkillsConfigured = technicalSkillsConfigured;
    }
    public void setWeeklyDigest(boolean weeklyDigest) { this.weeklyDigest = weeklyDigest; }
    public void setAtsScoreAlerts(boolean atsScoreAlerts) { this.atsScoreAlerts = atsScoreAlerts; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
}
