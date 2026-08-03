package com.ecommerce.inventory.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;

/**
 * JWT token validator for Inventory Service.
 * Supports both user tokens and service tokens.
 */
@Slf4j
@Component
public class JwtTokenValidator {

    @Value("${jwt.secret}")
    private String jwtSecret;

    public boolean validateToken(String token) {
        try {
            extractAllClaims(token);
            return true;
        } catch (Exception e) {
            log.warn("JWT validation failed in Inventory Service: {}", e.getMessage());
            return false;
        }
    }

    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    /**
     * Returns true if this token was issued to an internal service
     * (carries claim "service": true).
     */
    public boolean isServiceToken(String token) {
        Boolean flag = extractAllClaims(token).get("service", Boolean.class);
        return Boolean.TRUE.equals(flag);
    }

    /**
     * Extract the permissions list from a service token.
     * Returns an empty list for user tokens.
     */
    @SuppressWarnings("unchecked")
    public List<String> extractPermissions(String token) {
        Object perms = extractAllClaims(token).get("permissions");
        if (perms instanceof List<?> list) {
            return (List<String>) list;
        }
        return Collections.emptyList();
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSigningKey() {
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
