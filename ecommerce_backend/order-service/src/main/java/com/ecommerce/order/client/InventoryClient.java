package com.ecommerce.order.client;

import com.ecommerce.common.dto.InventoryDto;
import com.ecommerce.common.response.ApiResponse;
import com.ecommerce.order.config.InventoryFeignConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * Feign client for Inventory Service.
 *
 * All three methods use the service JWT injected automatically by
 * ServiceFeignInterceptor (registered via InventoryFeignConfig).
 * No manual token parameter is needed on any method.
 *
 * Internal write endpoints (/internal/reduce, /internal/increase)
 * are protected by hasAuthority('inventory:reduce/increase') on the
 * inventory-service side — only service JWTs carry these authorities.
 */
@FeignClient(
        name = "inventory-service",
        configuration = InventoryFeignConfig.class,
        fallback = InventoryClientFallback.class
)
public interface InventoryClient {

    @GetMapping("/api/v1/inventory/{productId}")
    ApiResponse<InventoryDto> getStock(@PathVariable("productId") Long productId);

    @PutMapping("/api/v1/inventory/internal/reduce/{productId}")
    ApiResponse<Void> reduceStock(
            @PathVariable("productId") Long productId,
            @RequestParam("quantity") Integer quantity);

    @PutMapping("/api/v1/inventory/internal/increase/{productId}")
    ApiResponse<Void> increaseStock(
            @PathVariable("productId") Long productId,
            @RequestParam("quantity") Integer quantity);
}
