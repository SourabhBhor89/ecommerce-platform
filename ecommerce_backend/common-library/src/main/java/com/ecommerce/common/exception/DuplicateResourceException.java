package com.ecommerce.common.exception;

/**
 * Thrown when a requested resource already exists (e.g., duplicate email on registration).
 */
public class DuplicateResourceException extends BusinessException {

    public DuplicateResourceException(String message) {
        super(message, 409);
    }
}
