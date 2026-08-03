package com.ecommerce.auth.controller;

import com.ecommerce.auth.dto.ServiceTokenRequest;
import com.ecommerce.auth.dto.ServiceTokenResponse;
import com.ecommerce.auth.service.ServiceTokenService;
import com.ecommerce.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Internal-only endpoint for issuing service-to-service JWT tokens.
 *
 * SECURITY NOTE:
 * This endpoint is whitelisted in SecurityConfig (/api/v1/auth/internal/**).
 * It must NEVER be exposed through the API Gateway to external clients.
 * The API Gateway routes only /api/v1/auth/** public paths — this endpoint
 * lives behind /api/v1/auth/internal/ which should be blocked at the gateway
 * level (no route defined for it) or restricted to internal network only.
 *
 * In production, further harden this with:
 *  - mTLS between services
 *  - IP allowlisting at the network layer
 *  - OAuth2 Client Credentials (future migration path)
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/auth/internal")
@RequiredArgsConstructor
@Tag(name = "Internal Auth", description = "Service-to-service token issuance — NOT for external clients")
public class InternalAuthController {

    private final ServiceTokenService serviceTokenService;

    /**
     * Generate a scoped service JWT for an internal service.
     *
     * <p>Called by services like order-service before making internal Feign calls.
     * The returned token has a 15-minute lifespan and carries only the service
     * identity and requested permissions — no user data.
     *
     * @param request the service name and required permission scopes
     * @return ServiceTokenResponse containing the signed JWT
     */
    @PostMapping("/service-token")
    @Operation(
            summary = "Issue a service JWT (internal only)",
            description = "Generates a short-lived service token for service-to-service calls. " +
                          "Never call this from client applications."
    )
    public ResponseEntity<ApiResponse<ServiceTokenResponse>> generateServiceToken(
            @Valid @RequestBody ServiceTokenRequest request) {
        log.info("Service token requested by service: {}", request.getServiceName());
        ServiceTokenResponse response = serviceTokenService.generateServiceToken(request);
        return ResponseEntity.ok(ApiResponse.success("Service token issued successfully", response));
    }
}
