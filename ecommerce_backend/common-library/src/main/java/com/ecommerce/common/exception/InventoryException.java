package com.ecommerce.common.exception;

/**
 * Thrown for inventory-related failures (insufficient stock, invalid stock updates, etc.).
 */
public class InventoryException extends BusinessException {

    public InventoryException(String message) {
        super(message, 400);
    }

    public InventoryException(String message, int statusCode) {
        super(message, statusCode);
    }
}
