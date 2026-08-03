package com.ecommerce.order.client.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request payload sent to auth-service to obtain an internal service JWT.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServiceTokenRequest {
    private String serviceName;
    private List<String> permissions;
}
