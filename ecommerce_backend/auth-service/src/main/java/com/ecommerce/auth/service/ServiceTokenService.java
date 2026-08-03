package com.ecommerce.auth.service;

import com.ecommerce.auth.dto.ServiceTokenRequest;
import com.ecommerce.auth.dto.ServiceTokenResponse;
import com.ecommerce.auth.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Generates scoped service JWTs for internal microservice authentication.
 *
 * WHY service tokens?
 * -------------------
 * Forwarding a customer's JWT to downstream services is a security anti-pattern:
 *  1. The customer gains ADMIN-level access to internal endpoints.
 *  2. Token scope leaks — a stolen customer token can call inventory directly.
 *  3. Violates Principle of Least Privilege.
 *
 * A service token contains:
 *  - sub: "order-service"    (service identity, NOT a user)
 *  - service: true           (discriminator flag for filters)
 *  - permissions: [...]      (fine-grained scopes, NOT RBAC roles)
 *  - exp: now + 15 minutes   (short-lived)
 *  - NO userId, NO customer role
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ServiceTokenService {

    private final JwtService jwtService;

    /**
     * Issue a service JWT for the given request.
     *
     * @param request contains serviceName and desired permissions
     * @return ServiceTokenResponse with the signed token
     */
    public ServiceTokenResponse generateServiceToken(ServiceTokenRequest request) {
        log.info("Issuing service token for service='{}' permissions={}",
                request.getServiceName(), request.getPermissions());

        String token = jwtService.generateServiceToken(
                request.getServiceName(),
                request.getPermissions()
        );

        return ServiceTokenResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresIn(jwtService.getServiceTokenExpiration())
                .serviceName(request.getServiceName())
                .permissions(request.getPermissions())
                .build();
    }
}
