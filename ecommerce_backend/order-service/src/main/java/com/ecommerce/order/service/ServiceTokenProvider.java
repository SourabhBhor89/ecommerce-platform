package com.ecommerce.order.service;

import com.ecommerce.order.client.AuthServiceClient;
import com.ecommerce.order.client.dto.ServiceTokenRequest;
import com.ecommerce.order.client.dto.ServiceTokenResponse;
import com.ecommerce.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Thread-safe, in-memory cache for the service JWT used when calling inventory-service.
 *
 * WHY ApplicationContext instead of @RequiredArgsConstructor?
 * -----------------------------------------------------------
 * ServiceTokenProvider is injected into InventoryFeignConfig (a Feign child-context
 * configuration class). If we inject AuthServiceClient directly via constructor,
 * Spring must resolve it during the Feign context initialisation — but AuthServiceClient
 * is itself a Feign bean also being initialised at the same time → circular dependency.
 *
 * The fix: look up AuthServiceClient lazily from the ApplicationContext the first time
 * getBearerToken() is actually called (at request time, not at startup).
 * By that point all Feign beans are fully initialised.
 */
@Slf4j
@Component
public class ServiceTokenProvider {

    private final ApplicationContext applicationContext;

    @Value("${service.name}")
    private String serviceName;

    @Value("${service.inventory.permissions}")
    private String inventoryPermissionsConfig;  // comma-separated: "inventory:reduce,inventory:increase"

    private static final long REFRESH_BUFFER_MS = 60_000L;

    private volatile String cachedToken = null;
    private volatile Instant tokenExpiresAt = Instant.EPOCH;
    private final ReentrantLock lock = new ReentrantLock();

    public ServiceTokenProvider(ApplicationContext applicationContext) {
        this.applicationContext = applicationContext;
    }

    /**
     * Returns a valid "Bearer <token>" string.
     * Fetches or refreshes automatically when within 60 s of expiry.
     */
    public String getBearerToken() {
        if (isTokenValid()) {
            log.debug("Using cached service token. Expires at: {}", tokenExpiresAt);
            return "Bearer " + cachedToken;
        }

        lock.lock();
        try {
            if (isTokenValid()) {
                log.debug("Using cached service token after lock. Expires at: {}", tokenExpiresAt);
                return "Bearer " + cachedToken;
            }
            return "Bearer " + fetchAndCache();
        } finally {
            lock.unlock();
        }
    }

    private boolean isTokenValid() {
        return cachedToken != null
                && Instant.now().plusMillis(REFRESH_BUFFER_MS).isBefore(tokenExpiresAt);
    }

    private String fetchAndCache() {
        List<String> permissions = List.of(inventoryPermissionsConfig.split(","));
        log.info("Requesting service token from auth-service. service='{}' permissions={}",
                serviceName, permissions);

        // Lazy lookup — AuthServiceClient is fully initialised by the time this runs
        AuthServiceClient authClient = applicationContext.getBean(AuthServiceClient.class);

        ServiceTokenRequest request = ServiceTokenRequest.builder()
                .serviceName(serviceName)
                .permissions(permissions)
                .build();

        ApiResponse<ServiceTokenResponse> response = authClient.getServiceToken(request);

        if (!response.isSuccess() || response.getData() == null) {
            throw new IllegalStateException(
                    "Failed to obtain service token from auth-service: " + response.getMessage());
        }

        ServiceTokenResponse tokenData = response.getData();
        cachedToken = tokenData.getAccessToken();
        tokenExpiresAt = Instant.now().plusMillis(tokenData.getExpiresIn());

        log.info("Service token cached. service='{}' expires={}", tokenData.getServiceName(), tokenExpiresAt);
        return cachedToken;
    }
}
