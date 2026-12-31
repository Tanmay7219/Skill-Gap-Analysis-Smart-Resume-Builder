package com.careercraft.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ProfileUpdateRequest(
        @JsonAlias("name") @NotBlank @Size(max = 100) String fullName,
        @NotBlank @Email @Size(max = 254) String email,
        @Size(max = 200) String university,
        @Size(max = 120) String degree,
        @Size(max = 120) String headline,
        @Size(max = 100) String country,
        @Size(max = 100) String state,
        @Size(max = 100) String city,
        @Size(max = 255) String location,
        @Size(max = 50) List<@NotBlank @Size(max = 80) String> skills) {
}
