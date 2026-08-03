package com.ecommerce.gateway.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * Global CORS configuration for the API Gateway.
 *
 * Spring Cloud Gateway is built on WebFlux (reactive). The correct way to
 * configure CORS here is via CorsWebFilter — NOT @CrossOrigin or
 * WebMvcConfigurer (those are for servlet-based apps).
 *
 * The allowed origin is injected from application.yml so it can be
 * overridden per environment without code changes.
 */
@Configuration
public class CorsConfig {

    @Value("${cors.allowed-origins:http://localhost:4200}")
    private String allowedOrigins;

    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration config = new CorsConfiguration();

        // ── Allowed origins ────────────────────────────────────────────────
        // Split comma-separated list from config (e.g. dev + staging URLs)
        List<String> origins = Arrays.asList(allowedOrigins.split(","));
        config.setAllowedOrigins(origins);

        // ── Allowed methods ────────────────────────────────────────────────
        config.setAllowedMethods(List.of(
                HttpMethod.GET.name(),
                HttpMethod.POST.name(),
                HttpMethod.PUT.name(),
                HttpMethod.DELETE.name(),
                HttpMethod.PATCH.name(),
                HttpMethod.OPTIONS.name()
        ));

        // ── Allowed headers ────────────────────────────────────────────────
        config.setAllowedHeaders(List.of(
                HttpHeaders.AUTHORIZATION,
                HttpHeaders.CONTENT_TYPE,
                HttpHeaders.ACCEPT,
                "X-Requested-With",
                "X-Skip-Loading",    // used by Angular loadingInterceptor
                "X-Auth-User"        // forwarded by AuthenticationFilter
        ));

        // ── Exposed headers ────────────────────────────────────────────────
        // Headers the browser JS can read from the response
        config.setExposedHeaders(List.of(
                HttpHeaders.AUTHORIZATION,
                "X-Total-Count"
        ));

        // ── Credentials (cookies / auth headers) ──────────────────────────
        config.setAllowCredentials(true);

        // ── Preflight cache ────────────────────────────────────────────────
        // Browser caches the preflight response for 1 hour
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);  // Apply to all paths

        return new CorsWebFilter(source);
    }
}
