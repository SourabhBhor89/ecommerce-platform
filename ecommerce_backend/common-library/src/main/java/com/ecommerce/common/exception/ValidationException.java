package com.ecommerce.common.exception;

import java.util.List;

/**
 * Thrown when request validation fails.
 */
public class ValidationException extends BusinessException {

    private final List<String> validationErrors;

    public ValidationException(String message, List<String> validationErrors) {
        super(message, 400);
        this.validationErrors = validationErrors;
    }

    public ValidationException(String message) {
        super(message, 400);
        this.validationErrors = List.of(message);
    }

    public List<String> getValidationErrors() {
        return validationErrors;
    }
}
