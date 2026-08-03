package com.ecommerce.order.client;

import com.ecommerce.common.dto.ProductDto;
import com.ecommerce.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * Fallback implementation for Product Service Feign Client.
 */
@Slf4j
@Component
public class ProductClientFallback implements ProductClient {

    @Override
    public ApiResponse<ProductDto> getProductById(Long id, String token) {
        log.error("Product Service call failed for product ID: {}. Returning fallback error response.", id);
        return ApiResponse.error("Product service is currently unavailable. Please try again later.", 503);
    }
}
