package com.ecommerce.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request DTO for generating an internal service JWT.
 * Called by trusted internal services (e.g. order-service) to obtain
 * a scoped service token — never exposed to end-users.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceTokenRequest {

    /**
     * Logical name of the requesting service (e.g. "order-service").
     * Becomes the JWT subject.
     */
    @NotBlank(message = "Service name is required")
    private String serviceName;

    /**
     * Fine-grained permission scopes this token should carry.
     * Example: ["inventory:reduce", "inventory:increase"]
     */
    @NotEmpty(message = "At least one permission is required")
    private List<String> permissions;
}
