package com.ecommerce.auth.client;

import com.ecommerce.auth.client.dto.UserCreateRequest;
import com.ecommerce.common.response.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * Feign client for communicating with user-service.
 *
 * "user-service" matches the spring.application.name in user-service's application.yml.
 * Eureka resolves the actual host:port at runtime via service discovery.
 */
@FeignClient(
        name = "user-service",
        fallback = UserServiceClientFallback.class
)
public interface UserServiceClient {

    /**
     * Creates a user profile in user-service after successful registration
     * in auth-service. This is an internal endpoint not exposed via the gateway.
     *
     * @param request user data mirrored from auth-service
     * @return the created user profile response
     */
    @PostMapping("/api/v1/users/internal/create")
    ResponseEntity<ApiResponse<Object>> createUserProfile(@RequestBody UserCreateRequest request);
}
