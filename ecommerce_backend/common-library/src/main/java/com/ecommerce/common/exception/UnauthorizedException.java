package com.ecommerce.common.exception;

/**
 * Thrown when a user is not authorized to perform an action.
 */
public class UnauthorizedException extends BusinessException {

    public UnauthorizedException(String message) {
        super(message, 401);
    }

    public UnauthorizedException() {
        super("Unauthorized access. Please login to continue.", 401);
    }
}
