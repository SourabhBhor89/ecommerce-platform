package com.ecommerce.order.config;

import com.ecommerce.order.service.ServiceTokenProvider;
import feign.RequestInterceptor;
import feign.RequestTemplate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Feign request interceptor that automatically attaches the service JWT
 * to internal inventory Feign calls.
 *
 * IMPORTANT — NOT a @Component.
 * This class is registered only on InventoryClient via @FeignClient(configuration = ...)
 * which scopes it to that client only. Making it a global @Component would cause:
 *   1. It fires on AuthServiceClient too → ServiceTokenProvider.getBearerToken() is called
 *      → AuthServiceClient is invoked again to get a token → infinite recursion.
 *   2. A circular bean dependency at startup (Feign beans → interceptor → token provider
 *      → Feign bean).
 *
 * By scoping it to InventoryClient only, AuthServiceClient calls are never intercepted.
 */
@Slf4j
@RequiredArgsConstructor
public class ServiceFeignInterceptor implements RequestInterceptor {

    private final ServiceTokenProvider serviceTokenProvider;

    @Override
    public void apply(RequestTemplate template) {
        String bearerToken = serviceTokenProvider.getBearerToken();
        template.header("Authorization", bearerToken);
        log.debug("ServiceFeignInterceptor: attached service token to inventory request. url={}",
                template.url());
    }
}
