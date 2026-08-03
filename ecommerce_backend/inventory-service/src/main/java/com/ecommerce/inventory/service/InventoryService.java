package com.ecommerce.inventory.service;

import com.ecommerce.inventory.dto.StockResponse;
import com.ecommerce.inventory.dto.StockUpdateRequest;
import com.ecommerce.inventory.entity.Inventory;
import com.ecommerce.inventory.repository.InventoryRepository;
import com.ecommerce.common.exception.InventoryException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service managing inventory stock levels and allocations.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    @Transactional
    @CachePut(
            value = "inventory",
            key = "#result.productId"
    )
    public StockResponse updateStock(StockUpdateRequest request) {
        log.info("Updating stock for product: {} to: {}", request.getProductId(), request.getQuantity());
        Inventory inventory = inventoryRepository.findByProductId(request.getProductId())
                .orElse(Inventory.builder()
                        .productId(request.getProductId())
                        .quantity(0)
                        .build());
        inventory.setQuantity(request.getQuantity());
        inventory = inventoryRepository.save(inventory);

        return buildStockResponse(inventory);
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "inventory",
            key = "#productId"
    )
    public StockResponse getStock(Long productId) {
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new InventoryException("No inventory record found for product: " + productId, 404));
        return buildStockResponse(inventory);
    }

    @Transactional(readOnly = true)
    public List<StockResponse> checkStock(List<Long> productIds) {
        log.debug("Checking stock for product IDs: {}", productIds);
        List<Inventory> inventories = inventoryRepository.findByProductIdIn(productIds);

        return productIds.stream()
                .map(id -> {
                    Inventory inv = inventories.stream()
                            .filter(i -> i.getProductId().equals(id))
                            .findFirst()
                            .orElse(null);

                    return StockResponse.builder()
                            .productId(id)
                            .quantity(inv != null ? inv.getQuantity() : 0)
                            .inStock(inv != null && inv.getQuantity() > 0)
                            .build();
                })
                .toList();
    }

    @Transactional
    @CachePut(
            value = "inventory",
            key = "#result.productId"
    )
    public StockResponse reduceStock(Long productId, Integer quantity) {
        log.info("Reducing stock for product: {} by: {}", productId, quantity);
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new InventoryException("No inventory record found for product: " + productId, 404));

        if (inventory.getQuantity() < quantity) {
            throw new InventoryException(
                    String.format("Insufficient stock for product %d. Available: %d, Requested: %d",
                            productId, inventory.getQuantity(), quantity));
        }

        inventory.setQuantity(inventory.getQuantity() - quantity);
        inventory = inventoryRepository.save(inventory);
        log.debug("Stock reduced successfully. New stock: {}", inventory.getQuantity());
        return buildStockResponse(inventory);
    }

    @Transactional
    @CachePut(
            value = "inventory",
            key = "#result.productId"
    )
    public StockResponse increaseStock(Long productId, Integer quantity) {
        log.info("Increasing stock for product: {} by: {}", productId, quantity);
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElse(Inventory.builder()
                        .productId(productId)
                        .quantity(0)
                        .build());

        inventory.setQuantity(inventory.getQuantity() + quantity);
        inventory = inventoryRepository.save(inventory);
        log.debug("Stock increased successfully. New stock: {}", inventory.getQuantity());
        return buildStockResponse(inventory);
    }

    private StockResponse buildStockResponse(Inventory inventory) {
        return StockResponse.builder()
                .productId(inventory.getProductId())
                .quantity(inventory.getQuantity())
                .inStock(inventory.getQuantity() > 0)
                .build();
    }
}
