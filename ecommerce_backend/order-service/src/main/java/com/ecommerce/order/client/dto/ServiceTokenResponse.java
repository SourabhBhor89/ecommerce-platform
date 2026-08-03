package com.ecommerce.order.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response from auth-service's /api/v1/auth/internal/service-token endpoint.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceTokenResponse {
    private String accessToken;
    private String tokenType;
    private long expiresIn;
    private String serviceName;
    private List<String> permissions;
}
