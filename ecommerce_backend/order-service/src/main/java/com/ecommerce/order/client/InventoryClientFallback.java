package com.ecommerce.order.client;

import com.ecommerce.common.dto.InventoryDto;
import com.ecommerce.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * Fallback implementation for InventoryClient.
 * Invoked when inventory-service is unreachable or returns an error.
 */
@Slf4j
@Component
public class InventoryClientFallback implements InventoryClient {

    @Override
    public ApiResponse<InventoryDto> getStock(Long productId) {
        log.error("Fallback: failed to fetch stock for product: {}", productId);
        return ApiResponse.error("Inventory service unavailable", 503);
    }

    @Override
    public ApiResponse<Void> reduceStock(Long productId, Integer quantity) {
        log.error("Fallback: failed to reduce stock for product: {} qty: {}", productId, quantity);
        return ApiResponse.error("Inventory service unavailable", 503);
    }

    @Override
    public ApiResponse<Void> increaseStock(Long productId, Integer quantity) {
        log.error("Fallback: failed to increase stock for product: {} qty: {}", productId, quantity);
        return ApiResponse.error("Inventory service unavailable", 503);
    }
}
