package com.careercraft.security;

import com.careercraft.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private final SecretKey key;
    private final long standardExpiration;
    private final long rememberedExpiration;

    public JwtService(
            @Value("${app.jwt.secret}") String base64Secret,
            @Value("${app.jwt.expiration}") long standardExpiration,
            @Value("${app.jwt.remember-expiration}") long rememberedExpiration) {
        try {
            this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));
        } catch (RuntimeException exception) {
            throw new IllegalStateException("JWT_SECRET must be valid Base64 containing at least 32 random bytes.", exception);
        }
        this.standardExpiration = standardExpiration;
        this.rememberedExpiration = rememberedExpiration;
    }

    public String createToken(User user, boolean remember) {
        Instant issuedAt = Instant.now();
        long duration = remember ? rememberedExpiration : standardExpiration;
        return Jwts.builder()
                .subject(user.getId())
                .id(UUID.randomUUID().toString())
                .issuer("careercraft")
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(issuedAt))
                .expiration(Date.from(issuedAt.plusMillis(duration)))
                .signWith(key)
                .compact();
    }

    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .requireIssuer("careercraft")
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
