package com.ecommerce.inventory.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

/**
 * JWT authentication filter for the Inventory Service.
 *
 * Handles two distinct token types:
 *
 * 1. USER TOKEN — issued by auth-service to a human user.
 *    Claims: sub=email, role=ROLE_CUSTOMER/ROLE_ADMIN, service=false
 *    → Loads authorities from the "role" claim (Spring ROLE_ convention).
 *    → Used by admin endpoints: PUT /inventory, DELETE /inventory, etc.
 *
 * 2. SERVICE TOKEN — issued by auth-service to an internal service.
 *    Claims: sub=order-service, service=true, permissions=[inventory:reduce, ...]
 *    → Loads authorities directly from the "permissions" claim.
 *    → Used ONLY by internal endpoints: PUT /inventory/internal/reduce/{id}, etc.
 *    → @PreAuthorize("hasAuthority('inventory:reduce')") matches these authorities.
 *
 * Both token types are signed with the same secret and validated identically.
 * The "service=true" claim is the discriminator.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtTokenValidator jwtTokenValidator;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        final String jwt = authHeader.substring(7);

        try {
            if (!jwtTokenValidator.validateToken(jwt)) {
                log.warn("Invalid JWT received at Inventory Service from URI: {}", request.getRequestURI());
                filterChain.doFilter(request, response);
                return;
            }

            if (SecurityContextHolder.getContext().getAuthentication() != null) {
                // Already authenticated in this request
                filterChain.doFilter(request, response);
                return;
            }

            if (jwtTokenValidator.isServiceToken(jwt)) {
                // ---- SERVICE TOKEN path ----
                authenticateServiceToken(jwt, request);
            } else {
                // ---- USER TOKEN path ----
                authenticateUserToken(jwt, request);
            }

        } catch (Exception e) {
            log.warn("JWT filter error in Inventory Service for URI {}: {}", request.getRequestURI(), e.getMessage());
        }

        filterChain.doFilter(request, response);
    }

    /**
     * Authenticate a service JWT.
     * Authorities are loaded from the "permissions" claim.
     * Example: ["inventory:reduce"] → [SimpleGrantedAuthority("inventory:reduce")]
     */
    private void authenticateServiceToken(String jwt, HttpServletRequest request) {
        String serviceName = jwtTokenValidator.extractUsername(jwt);
        List<String> permissions = jwtTokenValidator.extractPermissions(jwt);

        List<SimpleGrantedAuthority> authorities = permissions.stream()
                .map(SimpleGrantedAuthority::new)
                .collect(Collectors.toList());

        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(serviceName, null, authorities);
        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authToken);

        log.info("Service token accepted. service='{}' permissions={} uri={}",
                serviceName, permissions, request.getRequestURI());
    }

    /**
     * Authenticate a user JWT.
     * Authority is loaded from the "role" claim (ROLE_ADMIN / ROLE_CUSTOMER).
     */
    private void authenticateUserToken(String jwt, HttpServletRequest request) {
        String username = jwtTokenValidator.extractUsername(jwt);
        String role = jwtTokenValidator.extractRole(jwt);

        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(
                        username,
                        null,
                        List.of(new SimpleGrantedAuthority(role)));
        authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authToken);

        log.debug("User token accepted. user='{}' role='{}' uri={}",
                username, role, request.getRequestURI());
    }
}
