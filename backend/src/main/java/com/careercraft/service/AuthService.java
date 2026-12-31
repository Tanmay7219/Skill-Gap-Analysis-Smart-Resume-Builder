package com.careercraft.service;

import com.careercraft.dto.AuthResponse;
import com.careercraft.dto.ChangePasswordRequest;
import com.careercraft.dto.LoginRequest;
import com.careercraft.dto.NotificationPreferencesRequest;
import com.careercraft.dto.NotificationPreferencesResponse;
import com.careercraft.dto.ProfileUpdateRequest;
import com.careercraft.dto.RegisterRequest;
import com.careercraft.dto.UserResponse;
import com.careercraft.entity.RevokedToken;
import com.careercraft.entity.User;
import com.careercraft.entity.UserRole;
import com.careercraft.exception.ApiException;
import com.careercraft.repository.JobDescriptionRepository;
import com.careercraft.repository.ResumeRepository;
import com.careercraft.repository.RevokedTokenRepository;
import com.careercraft.repository.SkillGapAnalysisRepository;
import com.careercraft.repository.UserRepository;
import com.careercraft.security.JwtService;
import io.jsonwebtoken.Claims;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final JobDescriptionRepository jobDescriptionRepository;
    private final SkillGapAnalysisRepository analysisRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UserResponseService userResponseService;
    private final RestClient restClient;
    private final String googleClientId;

    public AuthService(
            UserRepository userRepository,
            ResumeRepository resumeRepository,
            JobDescriptionRepository jobDescriptionRepository,
            SkillGapAnalysisRepository analysisRepository,
            RevokedTokenRepository revokedTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            UserResponseService userResponseService,
            RestClient.Builder restClientBuilder,
            @Value("${app.google.client-id:}") String googleClientId) {
        this.userRepository = userRepository;
        this.resumeRepository = resumeRepository;
        this.jobDescriptionRepository = jobDescriptionRepository;
        this.analysisRepository = analysisRepository;
        this.revokedTokenRepository = revokedTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userResponseService = userResponseService;
        this.restClient = restClientBuilder.build();
        this.googleClientId = googleClientId;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        User user = new User(UUID.randomUUID().toString(), request.fullName().trim(), email,
                passwordEncoder.encode(request.password()));
        applyRegistrationLocation(user, request.country(), request.state(), request.city(), request.location());
        return authenticate(userRepository.save(user), false);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(request.email()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.");
        }
        return authenticate(user, request.remember());
    }

    @Transactional
    public AuthResponse loginWithGoogle(String credential, boolean remember) {
        if (googleClientId.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Google sign-in is not configured on this server.");
        }
        Map<String, Object> claims;
        try {
            String url = UriComponentsBuilder.fromUriString("https://oauth2.googleapis.com/tokeninfo")
                    .queryParam("id_token", credential)
                    .build()
                    .encode()
                    .toUriString();
            claims = restClient.get().uri(url).retrieve().body(Map.class);
        } catch (RestClientException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Google sign-in could not be verified.");
        }

        if (claims == null
                || !googleClientId.equals(claims.get("aud"))
                || !"true".equalsIgnoreCase(String.valueOf(claims.get("email_verified")))
                || !(claims.get("email") instanceof String emailValue)
                || !(claims.get("sub") instanceof String subject)) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Google did not provide a verified account.");
        }
        String email = normalizeEmail(emailValue);
        User user = userRepository.findByGoogleSub(subject).orElseGet(() -> {
            User existing = userRepository.findByEmailIgnoreCase(email).orElse(null);
            if (existing != null) {
                if (existing.getGoogleSub() != null && !existing.getGoogleSub().equals(subject)) {
                    throw new ApiException(HttpStatus.CONFLICT, "This email is linked to another Google account.");
                }
                existing.setGoogleSub(subject);
                return userRepository.save(existing);
            }
            String name = claims.get("name") instanceof String displayName && !displayName.isBlank()
                    ? displayName.substring(0, Math.min(100, displayName.length()))
                    : email.substring(0, email.indexOf('@'));
            User created = new User(UUID.randomUUID().toString(), name, email, null);
            created.setGoogleSub(subject);
            return userRepository.save(created);
        });
        return authenticate(user, remember);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String userId) {
        return userResponseService.from(requireUser(userId));
    }

    @Transactional
    public void logout(String token) {
        Claims claims = jwtService.parse(token);
        if (claims.getId() != null) {
            revokedTokenRepository.save(new RevokedToken(
                    claims.getId(), claims.getSubject(), claims.getExpiration().toInstant()));
        }
    }

    @Transactional
    public UserResponse updateProfile(String userId, ProfileUpdateRequest request) {
        User user = requireUser(userId);
        String email = normalizeEmail(request.email());
        userRepository.findByEmailIgnoreCase(email).filter(existing -> !existing.getId().equals(userId))
                .ifPresent(existing -> { throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists."); });
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setUniversity(valueOrEmpty(request.university()));
        user.setDegree(valueOrEmpty(request.degree()));
        user.setHeadline(request.headline() == null || request.headline().isBlank() ? "Software Engineer" : request.headline().trim());
        user.setCountry(request.country() == null || request.country().isBlank() ? "United States" : request.country().trim());
        user.setState(valueOrEmpty(request.state()));
        user.setCity(valueOrEmpty(request.city()));
        user.setLocation(valueOrEmpty(request.location()));
        if (request.skills() != null) {
            user.setTechnicalSkills(new LinkedHashSet<>(request.skills().stream()
                    .map(String::trim)
                    .filter(skill -> !skill.isEmpty())
                    .toList()));
            user.setTechnicalSkillsConfigured(true);
        }
        return userResponseService.from(userRepository.save(user));
    }

    @Transactional
    public void changePassword(String userId, ChangePasswordRequest request) {
        User user = requireUser(userId);
        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect or no password is set for this account.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public NotificationPreferencesResponse getNotificationPreferences(String userId) {
        return NotificationPreferencesResponse.from(requireUser(userId));
    }

    @Transactional
    public NotificationPreferencesResponse updateNotificationPreferences(
            String userId,
            NotificationPreferencesRequest request) {
        User user = requireUser(userId);
        user.setWeeklyDigest(request.weeklyDigest());
        user.setAtsScoreAlerts(request.atsScoreAlerts());
        return NotificationPreferencesResponse.from(userRepository.save(user));
    }

    @Transactional
    public void deleteAccount(String userId) {
        User user = requireUser(userId);
        analysisRepository.deleteAllByUserId(userId);
        resumeRepository.deleteAllByUserId(userId);
        jobDescriptionRepository.deleteAllByUserId(userId);
        userRepository.delete(user);
    }

    @Transactional(readOnly = true)
    public User requireUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));
    }

    private AuthResponse authenticate(User user, boolean remember) {
        UserResponse response = userResponseService.from(user);
        return new AuthResponse(jwtService.createToken(user, remember), response);
    }

    private void applyRegistrationLocation(User user, String country, String state, String city, String location) {
        if (country != null && !country.isBlank()) user.setCountry(country.trim());
        if (state != null) user.setState(state.trim());
        if (city != null) user.setCity(city.trim());
        if (location != null) user.setLocation(location.trim());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private String valueOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }
}
