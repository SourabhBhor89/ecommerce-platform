package com.ecommerce.order.config;

import com.ecommerce.order.service.ServiceTokenProvider;
import org.springframework.context.annotation.Bean;

/**
 * Feign configuration exclusive to InventoryClient.
 * Provides the ServiceFeignInterceptor which auto-injects the service JWT.
 *
 * This configuration is NOT annotated with @Configuration to avoid global registration.
 * It's referenced explicitly by @FeignClient(configuration = InventoryFeignConfig.class).
 */
public class InventoryFeignConfig {

    @Bean
    public ServiceFeignInterceptor serviceFeignInterceptor(ServiceTokenProvider serviceTokenProvider) {
        return new ServiceFeignInterceptor(serviceTokenProvider);
    }
}
