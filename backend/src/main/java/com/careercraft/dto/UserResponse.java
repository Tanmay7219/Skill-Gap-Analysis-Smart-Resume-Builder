package com.careercraft.dto;

import com.careercraft.entity.User;
import java.time.Instant;
import java.util.List;

public record UserResponse(
        String id,
        String fullName,
        String name,
        String email,
        String role,
        String university,
        String degree,
        String headline,
        String country,
        String state,
        String city,
        String location,
        List<String> skills,
        Instant createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name(),
                user.getUniversity(),
                user.getDegree(),
                user.getHeadline(),
                user.getCountry(),
                user.getState(),
                user.getCity(),
                user.getLocation(),
                List.of(),
                user.getCreatedAt());
    }
}
