package com.ecommerce.order.client;

import com.ecommerce.order.client.dto.ServiceTokenRequest;
import com.ecommerce.order.client.dto.ServiceTokenResponse;
import com.ecommerce.common.response.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * Feign client for the auth-service internal token endpoint.
 * Used exclusively by ServiceTokenProvider to obtain service JWTs.
 *
 * "auth-service" matches spring.application.name in auth-service's application.yml.
 * Eureka resolves the real host:port at runtime.
 */
@FeignClient(name = "auth-service", path = "/api/v1/auth/internal")
public interface AuthServiceClient {

    /**
     * Request a service JWT from auth-service.
     * No Authorization header needed — the endpoint is permit-all on auth-service side.
     */
    @PostMapping("/service-token")
    ApiResponse<ServiceTokenResponse> getServiceToken(@RequestBody ServiceTokenRequest request);
}
