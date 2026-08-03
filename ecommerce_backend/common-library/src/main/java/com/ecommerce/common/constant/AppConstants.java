package com.ecommerce.common.constant;

/**
 * Application-wide constants shared across all microservices.
 */
public final class AppConstants {

    private AppConstants() {
        throw new IllegalStateException("Utility class");
    }

    // Pagination defaults
    public static final int DEFAULT_PAGE_NUMBER = 0;
    public static final int DEFAULT_PAGE_SIZE = 10;
    public static final int MAX_PAGE_SIZE = 100;
    public static final String DEFAULT_SORT_FIELD = "createdAt";
    public static final String DEFAULT_SORT_DIRECTION = "desc";

    // JWT Header
    public static final String AUTHORIZATION_HEADER = "Authorization";
    public static final String BEARER_PREFIX = "Bearer ";

    // Role names
    public static final String ROLE_ADMIN = "ROLE_ADMIN";
    public static final String ROLE_CUSTOMER = "ROLE_CUSTOMER";

    // Validation messages
    public static final String EMAIL_REQUIRED = "Email is required";
    public static final String EMAIL_INVALID = "Email format is invalid";
    public static final String PASSWORD_REQUIRED = "Password is required";
    public static final String PASSWORD_MIN_LENGTH = "Password must be at least 8 characters";
    public static final String NAME_REQUIRED = "Name is required";
    public static final String PHONE_REQUIRED = "Phone number is required";

    // Feign client names
    public static final String USER_SERVICE = "user-service";
    public static final String PRODUCT_SERVICE = "product-service";
    public static final String INVENTORY_SERVICE = "inventory-service";
    public static final String ORDER_SERVICE = "order-service";
    public static final String AUTH_SERVICE = "auth-service";
    public static final String NOTIFICATION_SERVICE = "notification-service";

    // API paths
    public static final String AUTH_BASE_PATH = "/api/v1/auth";
    public static final String USER_BASE_PATH = "/api/v1/users";
    public static final String PRODUCT_BASE_PATH = "/api/v1/products";
    public static final String CATEGORY_BASE_PATH = "/api/v1/categories";
    public static final String INVENTORY_BASE_PATH = "/api/v1/inventory";
    public static final String ORDER_BASE_PATH = "/api/v1/orders";

    // Order status
    public static final String ORDER_PENDING = "PENDING";
    public static final String ORDER_CONFIRMED = "CONFIRMED";
    public static final String ORDER_PROCESSING = "PROCESSING";
    public static final String ORDER_SHIPPED = "SHIPPED";
    public static final String ORDER_DELIVERED = "DELIVERED";
    public static final String ORDER_CANCELLED = "CANCELLED";
}
