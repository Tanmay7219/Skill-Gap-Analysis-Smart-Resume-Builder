package com.careercraft.controller;

import com.careercraft.dto.AuthResponse;
import com.careercraft.dto.ChangePasswordRequest;
import com.careercraft.dto.GoogleLoginRequest;
import com.careercraft.dto.LoginRequest;
import com.careercraft.dto.NotificationPreferencesRequest;
import com.careercraft.dto.NotificationPreferencesResponse;
import com.careercraft.dto.ProfileUpdateRequest;
import com.careercraft.dto.RegisterRequest;
import com.careercraft.dto.UserResponse;
import com.careercraft.service.AuthService;
import jakarta.validation.Valid;
import java.util.Map;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/google")
    public AuthResponse google(@Valid @RequestBody GoogleLoginRequest request) {
        return authService.loginWithGoogle(request.credential(), request.remember());
    }

    @PostMapping("/logout")
    public Map<String, String> logout(HttpServletRequest request) {
        String authorization = request.getHeader("Authorization");
        if (authorization != null && authorization.startsWith("Bearer ")) {
            authService.logout(authorization.substring(7));
        }
        return Map.of("message", "Signed out.");
    }

    @GetMapping("/me")
    public UserResponse currentUser(Authentication authentication) {
        return authService.getCurrentUser(authentication.getName());
    }

    @PutMapping("/me")
    public UserResponse updateProfile(Authentication authentication, @Valid @RequestBody ProfileUpdateRequest request) {
        return authService.updateProfile(authentication.getName(), request);
    }

    @PutMapping("/password")
    public ResponseEntity<Void> updatePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(authentication.getName(), request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/preferences")
    public NotificationPreferencesResponse getPreferences(Authentication authentication) {
        return authService.getNotificationPreferences(authentication.getName());
    }

    @PutMapping("/preferences")
    public NotificationPreferencesResponse updatePreferences(
            Authentication authentication,
            @RequestBody NotificationPreferencesRequest request) {
        return authService.updateNotificationPreferences(authentication.getName(), request);
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteAccount(Authentication authentication) {
        authService.deleteAccount(authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
