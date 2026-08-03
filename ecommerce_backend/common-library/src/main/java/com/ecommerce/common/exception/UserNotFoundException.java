package com.ecommerce.common.exception;

/**
 * Thrown when a requested user is not found.
 */
public class UserNotFoundException extends BusinessException {

    public UserNotFoundException(String message) {
        super(message, 404);
    }

    public UserNotFoundException(Long userId) {
        super("User not found with id: " + userId, 404);
    }
}
