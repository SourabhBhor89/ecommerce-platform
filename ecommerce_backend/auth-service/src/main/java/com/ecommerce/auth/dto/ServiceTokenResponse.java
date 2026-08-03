package com.ecommerce.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response DTO returned after issuing an internal service JWT.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceTokenResponse {

    /** The signed service JWT — attach as "Authorization: Bearer <token>". */
    private String accessToken;

    /** Always "Bearer". */
    private String tokenType;

    /** Expiry in milliseconds (from config: jwt.service-token-expiration). */
    private long expiresIn;

    /** The service name embedded as JWT subject. */
    private String serviceName;

    /** Permission scopes embedded in the token. */
    private List<String> permissions;
}
