package com.ecommerce.order.service;

import com.ecommerce.order.client.InventoryClient;
import com.ecommerce.order.client.ProductClient;
import com.ecommerce.order.dto.*;
import com.ecommerce.order.entity.Order;
import com.ecommerce.order.entity.OrderItem;
import com.ecommerce.order.mapper.OrderMapper;
import com.ecommerce.order.repository.OrderRepository;
import com.ecommerce.order.security.JwtTokenValidator;
import com.ecommerce.common.dto.InventoryDto;
import com.ecommerce.common.dto.ProductDto;
import com.ecommerce.common.enums.OrderStatus;
import com.ecommerce.common.exception.BusinessException;
import com.ecommerce.common.exception.InventoryException;
import com.ecommerce.common.exception.OrderNotFoundException;
import com.ecommerce.common.response.ApiResponse;
import com.ecommerce.common.response.PagedResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Service orchestrating order creation, Feign client checkups, calculations, and cancellation logic.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductClient productClient;
    private final InventoryClient inventoryClient;
    private final OrderMapper orderMapper;
    private final JwtTokenValidator jwtTokenValidator;

    @Transactional
    public OrderResponse placeOrder(OrderRequest request) {
        log.info("Initiating placement of order for user: {}", request.getUserId());
        String token = getBearerToken();  // used for product-service call only

        Order order = Order.builder()
                .userId(request.getUserId())
                .status(OrderStatus.PENDING)
                .shippingAddress(request.getShippingAddress())
                .shippingCity(request.getShippingCity())
                .shippingState(request.getShippingState())
                .shippingZipCode(request.getShippingZipCode())
                .shippingCountry(request.getShippingCountry())
                .items(new ArrayList<>())
                .build();

        BigDecimal grandTotal = BigDecimal.ZERO;

        for (OrderItemRequest itemReq : request.getItems()) {
            // 1. Fetch details from Product Service
            ApiResponse<ProductDto> productResp = productClient.getProductById(itemReq.getProductId(), token);
            if (!productResp.isSuccess() || productResp.getData() == null) {
                throw new BusinessException("Product not found or service unavailable: " + itemReq.getProductId(), 404);
            }
            ProductDto product = productResp.getData();

            // 2. Validate availability in Inventory Service (service JWT auto-injected)
            ApiResponse<InventoryDto> inventoryResp = inventoryClient.getStock(itemReq.getProductId());
            if (!inventoryResp.isSuccess() || inventoryResp.getData() == null) {
                throw new InventoryException("Inventory validation failed for product: " + itemReq.getProductId(), 503);
            }
            InventoryDto inventory = inventoryResp.getData();

            if (inventory.getQuantity() < itemReq.getQuantity()) {
                throw new InventoryException(String.format("Insufficient stock for product %s. Available: %d, Requested: %d",
                        product.getName(), inventory.getQuantity(), itemReq.getQuantity()));
            }

            // 3. Deduct stock via internal service-to-service endpoint.
            // ServiceFeignInterceptor automatically attaches the service JWT —
            // the customer token is NEVER forwarded for write operations.
            ApiResponse<Void> reductionResp = inventoryClient.reduceStock(
                    itemReq.getProductId(), itemReq.getQuantity());
            if (!reductionResp.isSuccess()) {
                throw new InventoryException("Failed to reserve stock for product: " + itemReq.getProductId());
            }

            // 4. Create and attach OrderItem
            OrderItem orderItem = OrderItem.builder()
                    .productId(itemReq.getProductId())
                    .quantity(itemReq.getQuantity())
                    .price(product.getPrice())
                    .build();

            order.addOrderItem(orderItem);

            BigDecimal itemTotal = product.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            grandTotal = grandTotal.add(itemTotal);
        }

        order.setTotalPrice(grandTotal);
        order.setStatus(OrderStatus.CONFIRMED);
        order = orderRepository.save(order);
        log.info("Order successfully completed and placed. Order ID: {}", order.getId());

        return orderMapper.toResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId) {
        log.info("Request to cancel order ID: {}", orderId);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BusinessException("Order is already cancelled");
        }
        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.SHIPPED) {
            throw new BusinessException("Shipped or delivered orders cannot be cancelled");
        }

        String role = getCurrentUserRole();
        if (!"ROLE_ADMIN".equals(role)) {
            Long currentUserId = getCurrentUserId();
            if (currentUserId == null || !currentUserId.equals(order.getUserId())) {
                log.warn("Access denied: user {} attempted to access order {} owned by user {}",
                        currentUserId, orderId, order.getUserId());
                throw new BusinessException("Access denied: you can only view your own orders", 403);
            }
        }

        // Replenish stock via internal service-to-service endpoint (service JWT auto-injected)
        for (OrderItem item : order.getItems()) {
            ApiResponse<Void> increaseResp = inventoryClient.increaseStock(
                    item.getProductId(), item.getQuantity());
            if (!increaseResp.isSuccess()) {
                log.error("Failed to replenish inventory for product: {} on cancellation of order: {}",
                        item.getProductId(), orderId);
            }
        }

        order.setStatus(OrderStatus.CANCELLED);
        order = orderRepository.save(order);
        log.info("Order ID: {} cancelled successfully", orderId);

        return orderMapper.toResponse(order);
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "orders",
            key = "#orderId"
    )
    public OrderResponse getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new OrderNotFoundException(orderId));

        // Authorization check: ADMIN can see any order;
        // a CUSTOMER can only see their own order.
        String role = getCurrentUserRole();
        if (!"ROLE_ADMIN".equals(role)) {
            Long currentUserId = getCurrentUserId();
            if (currentUserId == null || !currentUserId.equals(order.getUserId())) {
                log.warn("Access denied: user {} attempted to access order {} owned by user {}",
                        currentUserId, orderId, order.getUserId());
                throw new BusinessException("Access denied: you can only view your own orders", 403);
            }
        }

        log.debug("Order {} retrieved by user {} (role={})", orderId, getCurrentUserId(), role);
        return orderMapper.toResponse(order);
    }

    @Transactional(readOnly = true)
    @Cacheable(
            value = "userOrders",
            key = "#userId + '_' + #page + '_' + #size"
    )
    public PagedResponse<OrderResponse> getOrdersByUser(Long userId, int page, int size) {

        String role = getCurrentUserRole();

        if (!"ROLE_ADMIN".equals(role)) {

            Long currentUserId = getCurrentUserId();

            if (currentUserId == null || !currentUserId.equals(userId)) {
                log.warn(
                        "Access denied. User {} attempted to access orders of user {}",
                        currentUserId,
                        userId
                );

                throw new BusinessException(
                        "Access denied: you can only view your own orders",
                        403
                );
            }
        }

        Pageable pageable = PageRequest.of(page, size,
                Sort.by("createdAt").descending());

        Page<Order> orderPage =
                orderRepository.findByUserId(userId, pageable);

        List<OrderResponse> content = orderPage.getContent()
                .stream()
                .map(orderMapper::toResponse)
                .toList();

        return PagedResponse.of(
                content,
                orderPage.getNumber(),
                orderPage.getSize(),
                orderPage.getTotalElements(),
                orderPage.getTotalPages(),
                orderPage.isLast()
        );
    }

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> getAllOrders(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orderPage = orderRepository.findAll(pageable);

        List<OrderResponse> content = orderPage.getContent()
                .stream()
                .map(orderMapper::toResponse)
                .toList();

        return PagedResponse.of(
                content,
                orderPage.getNumber(),
                orderPage.getSize(),
                orderPage.getTotalElements(),
                orderPage.getTotalPages(),
                orderPage.isLast()
        );
    }

    private String getBearerToken() {
        Object credentials = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        if (credentials instanceof String) {
            return "Bearer " + credentials;
        }
        return "Bearer dummy-or-system-token";
    }

    /**
     * Extract the authenticated user's ID from the JWT stored in SecurityContext credentials.
     * Returns null if the token has no userId (e.g. service tokens).
     */
    private Long getCurrentUserId() {
        Object credentials = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        if (credentials instanceof String jwt) {
            return jwtTokenValidator.extractUserId(jwt);
        }
        return null;
    }

    /**
     * Extract the authenticated user's role from the JWT stored in SecurityContext credentials.
     */
    private String getCurrentUserRole() {
        Object credentials = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        if (credentials instanceof String jwt) {
            return jwtTokenValidator.extractRole(jwt);
        }
        return "";
    }
}
