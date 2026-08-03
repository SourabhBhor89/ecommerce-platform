package com.ecommerce.order.client;

import com.ecommerce.common.constant.AppConstants;
import com.ecommerce.common.dto.ProductDto;
import com.ecommerce.common.response.ApiResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

/**
 * OpenFeign Client to call Product Service endpoints.
 */
@FeignClient(name = AppConstants.PRODUCT_SERVICE, fallback = ProductClientFallback.class)
public interface ProductClient {

    @GetMapping("/api/v1/products/{id}")
    ApiResponse<ProductDto> getProductById(
            @PathVariable("id") Long id,
            @RequestHeader(AppConstants.AUTHORIZATION_HEADER) String token);
}
