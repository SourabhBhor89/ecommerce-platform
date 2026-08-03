package com.ecommerce.common.exception;

/**
 * Thrown when a requested product is not found.
 */
public class ProductNotFoundException extends BusinessException {

    public ProductNotFoundException(String message) {
        super(message, 404);
    }

    public ProductNotFoundException(Long productId) {
        super("Product not found with id: " + productId, 404);
    }
}
