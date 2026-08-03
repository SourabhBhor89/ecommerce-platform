package com.ecommerce.auth.client;

import com.ecommerce.auth.client.dto.UserCreateRequest;
import com.ecommerce.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;

/**
 * Fallback implementation for UserServiceClient.
 *
 * Invoked when user-service is unreachable or returns an error.
 * Logs a warning so the issue is visible in auth-service logs.
 * Registration itself is NOT rolled back here — the auth record is already
 * committed. A retry or reconciliation job can be added later if needed.
 */
@Slf4j
@Component
public class UserServiceClientFallback implements UserServiceClient {

    @Override
    public ResponseEntity<ApiResponse<Object>> createUserProfile(UserCreateRequest request) {
        log.error(
            "user-service is unavailable — could not create profile for email: {}. " +
            "The auth record was saved. Manual sync or retry required.",
            request.getEmail()
        );
        return ResponseEntity.ok(
            ApiResponse.success("Fallback: user profile sync pending", null)
        );
    }
}
