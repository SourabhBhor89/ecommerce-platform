package com.ecommerce.common.exception;

/**
 * Thrown when a requested order is not found.
 */
public class OrderNotFoundException extends BusinessException {

    public OrderNotFoundException(String message) {
        super(message, 404);
    }

    public OrderNotFoundException(Long orderId) {
        super("Order not found with id: " + orderId, 404);
    }
}
