package com.ecommerce.auth.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

/**
 * JWT service responsible for generating, validating, and extracting claims from JWTs.
 * Uses HMAC-SHA256 signing.
 *
 * Two token flavours are supported:
 *  - User token  : subject = email, claims: role, userId
 *  - Service token: subject = service-name, claims: service=true, permissions=[...]
 */
@Slf4j
@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    @Value("${jwt.service-token-expiration}")
    private long serviceTokenExpiration;

    // -------------------------------------------------------------------------
    // User token
    // -------------------------------------------------------------------------

    /**
     * Generate a JWT access token for a human user.
     *
     * @param email  the user's email (subject)
     * @param role   the user's role (e.g. ROLE_CUSTOMER)
     * @param userId the user's database ID
     * @return signed JWT string
     */
    public String generateToken(String email, String role, Long userId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role);
        claims.put("userId", userId);
        claims.put("service", false);
        return buildToken(claims, email, jwtExpiration);
    }

    // -------------------------------------------------------------------------
    // Service token
    // -------------------------------------------------------------------------

    /**
     * Generate a short-lived service JWT for internal service-to-service calls.
     * The token carries NO user identity — only service name and permission scopes.
     *
     * @param serviceName  logical name of the requesting service (becomes JWT subject)
     * @param permissions  fine-grained scopes e.g. ["inventory:reduce"]
     * @return signed service JWT string
     */
    public String generateServiceToken(String serviceName, List<String> permissions) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("service", true);
        claims.put("permissions", permissions);
        log.info("Generating service token for service: {} with permissions: {}", serviceName, permissions);
        return buildToken(claims, serviceName, serviceTokenExpiration);
    }

    /**
     * Return true when the token was issued to an internal service
     * (i.e. the "service" claim is Boolean.TRUE).
     */
    public boolean isServiceToken(String token) {
        Boolean serviceFlag = extractClaim(token, claims -> claims.get("service", Boolean.class));
        return Boolean.TRUE.equals(serviceFlag);
    }

    /**
     * Extract the service name (subject) from a service token.
     */
    public String extractServiceName(String token) {
        return extractUsername(token);   // subject holds the service name
    }

    /**
     * Extract the permissions list from a service token.
     */
    @SuppressWarnings("unchecked")
    public List<String> extractPermissions(String token) {
        return extractClaim(token, claims -> (List<String>) claims.get("permissions"));
    }

    /**
     * Return the configured service-token expiration in milliseconds.
     */
    public long getServiceTokenExpiration() {
        return serviceTokenExpiration;
    }

    /**
     * Generate a JWT token with extra claims.
     *
     * @param extraClaims additional claims to embed
     * @param subject     the JWT subject (email)
     * @param expiration  token lifetime in milliseconds
     * @return signed JWT string
     */
    public String buildToken(Map<String, Object> extraClaims, String subject, long expiration) {
        return Jwts.builder()
                .claims(extraClaims)
                .subject(subject)
                .issuedAt(new Date(System.currentTimeMillis()))
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * Validate a JWT token against a given username.
     *
     * @param token    the JWT string
     * @param username the expected username/subject
     * @return true if valid
     */
    public boolean isTokenValid(String token, String username) {
        final String extractedUsername = extractUsername(token);
        return extractedUsername.equals(username) && !isTokenExpired(token);
    }

    /**
     * Extract the username (subject) from a JWT token.
     *
     * @param token the JWT string
     * @return the subject (email)
     */
    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    /**
     * Extract the role claim from a JWT token.
     *
     * @param token the JWT string
     * @return the role string
     */
    public String extractRole(String token) {
        return extractClaim(token, claims -> claims.get("role", String.class));
    }

    /**
     * Extract a specific claim from a JWT token using a resolver function.
     *
     * @param token          the JWT string
     * @param claimsResolver function to extract the desired claim
     * @return the extracted claim value
     */
    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    /**
     * Get the configured JWT expiration time in milliseconds.
     *
     * @return expiration in ms
     */
    public long getJwtExpiration() {
        return jwtExpiration;
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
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
