package com.ecommerce.inventory.controller;

import com.ecommerce.inventory.dto.StockResponse;
import com.ecommerce.inventory.dto.StockUpdateRequest;
import com.ecommerce.inventory.service.InventoryService;
import com.ecommerce.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * REST controller for inventory operations.
 */
@RestController
@RequestMapping("/api/v1/inventory")
@RequiredArgsConstructor
@Tag(name = "Inventory Management", description = "APIs for stock level management")
@SecurityRequirement(name = "bearerAuth")
public class InventoryController {

    private final InventoryService inventoryService;

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update product stock level (Admin only)")
    public ResponseEntity<ApiResponse<StockResponse>> updateStock(
            @Valid @RequestBody StockUpdateRequest request) {
        StockResponse response = inventoryService.updateStock(request);
        return ResponseEntity.ok(ApiResponse.success("Stock level updated successfully", response));
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Get stock levels for a product")
    public ResponseEntity<ApiResponse<StockResponse>> getStock(@PathVariable Long productId) {
        StockResponse response = inventoryService.getStock(productId);
        return ResponseEntity.ok(ApiResponse.success("Stock levels retrieved successfully", response));
    }

    @GetMapping("/check")
    @Operation(summary = "Check availability for multiple products")
    public ResponseEntity<ApiResponse<List<StockResponse>>> checkStock(
            @RequestParam List<Long> productIds) {
        List<StockResponse> responses = inventoryService.checkStock(productIds);
        return ResponseEntity.ok(ApiResponse.success("Stock availability checked", responses));
    }

    @PutMapping("/reduce/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Reduce product stock (Admin only - legacy customer-facing endpoint)")
    @Deprecated(forRemoval = true)
    public ResponseEntity<ApiResponse<Void>> reduceStock(
            @PathVariable Long productId,
            @RequestParam Integer quantity) {
        inventoryService.reduceStock(productId, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock reduced successfully", null));
    }

    @PutMapping("/increase/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Increase product stock (Admin only - legacy customer-facing endpoint)")
    @Deprecated(forRemoval = true)
    public ResponseEntity<ApiResponse<Void>> increaseStock(
            @PathVariable Long productId,
            @RequestParam Integer quantity) {
        inventoryService.increaseStock(productId, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock increased successfully", null));
    }

    /**
     * Internal service-only endpoint for reducing stock during order placement.
     * <p>
     * This endpoint is protected using fine-grained permission-based authorization
     * ("inventory:reduce") rather than a customer role (ROLE_ADMIN). It is called
     * ONLY by internal services like order-service using a service JWT.
     * <p>
     * NEVER expose this via the API Gateway. This is service-to-service only.
     */
    @PutMapping("/internal/reduce/{productId}")
    @PreAuthorize("hasAuthority('inventory:reduce')")
    @Operation(
            summary = "Reduce product stock (internal service-to-service only)",
            description = "Called by order-service when placing an order. " +
                          "Requires service JWT with 'inventory:reduce' permission."
    )
    public ResponseEntity<ApiResponse<Void>> reduceStockInternal(
            @PathVariable Long productId,
            @RequestParam Integer quantity) {
        inventoryService.reduceStock(productId, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock reduced successfully (internal)", null));
    }

    /**
     * Internal service-only endpoint for replenishing stock during order cancellation.
     * <p>
     * Same authentication pattern as reduceStockInternal: service JWT with
     * "inventory:increase" permission.
     */
    @PutMapping("/internal/increase/{productId}")
    @PreAuthorize("hasAuthority('inventory:increase')")
    @Operation(
            summary = "Increase product stock (internal service-to-service only)",
            description = "Called by order-service when cancelling an order. " +
                          "Requires service JWT with 'inventory:increase' permission."
    )
    public ResponseEntity<ApiResponse<Void>> increaseStockInternal(
            @PathVariable Long productId,
            @RequestParam Integer quantity) {
        inventoryService.increaseStock(productId, quantity);
        return ResponseEntity.ok(ApiResponse.success("Stock increased successfully (internal)", null));
    }
}
