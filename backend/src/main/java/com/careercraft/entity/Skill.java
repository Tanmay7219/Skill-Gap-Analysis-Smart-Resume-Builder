package com.careercraft.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(name = "skills", indexes = {
        @Index(name = "skills_name_idx", columnList = "skill_name", unique = true)
})
public class Skill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "skill_name", length = 100, nullable = false, unique = true)
    private String skillName;

    @Column(length = 60, nullable = false)
    private String category;

    protected Skill() {
    }

    public Skill(String skillName, String category) {
        this.skillName = skillName;
        this.category = category;
    }

    public Long getId() { return id; }
    public String getSkillName() { return skillName; }
    public String getCategory() { return category; }
}
