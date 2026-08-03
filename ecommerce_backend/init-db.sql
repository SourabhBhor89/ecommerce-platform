-- Database initialization scripts for the E-Commerce Microservices.
-- Pre-creates separate microservice schemas.

CREATE DATABASE IF NOT EXISTS `ecommerce_auth` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `ecommerce_users` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `ecommerce_products` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `ecommerce_inventory` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `ecommerce_orders` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Select auth database to seed administrative accounts
USE `ecommerce_auth`;

-- Admin password is encrypted using BCrypt ($2a$10$75S3K46xel1ZLmWVWqLgQ.S.SWbo9q3Zkt3wBJYIc2qPqRdCP5.nq = 'admin123')
INSERT INTO `users` (id, first_name, last_name, email, password, phone, role, active, created_at, created_by)
VALUES (1, 'Admin', 'User', 'admin@ecommerce.com', '$2a$10$75S3K46xel1ZLmWVWqLgQ.S.SWbo9q3Zkt3wBJYIc2qPqRdCP5.nq', '+1111111111', 'ROLE_ADMIN', 1, NOW(), 'system')
ON DUPLICATE KEY UPDATE id=id;

-- Seed product category data
USE `ecommerce_products`;

INSERT INTO `categories` (id, name, description, active, created_at, created_by) VALUES
(1, 'Electronics', 'Phones, computers, laptops, accessories', 1, NOW(), 'system'),
(2, 'Apparel', 'Clothing, footwear, style wear', 1, NOW(), 'system'),
(3, 'Home & Kitchen', 'Home furniture and cooking utensils', 1, NOW(), 'system')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO `products` (id, name, description, price, sku, image_url, category_id, active, created_at, created_by) VALUES
(1, 'Smartphone X', 'Latest generation flagship mobile phone', 999.99, 'SKU-SMART-X', 'http://images.ecommerce.com/smart-x.jpg', 1, 1, NOW(), 'system'),
(2, 'Wireless Headset Pro', 'Noise-cancelling bluetooth over-ear headphones', 199.99, 'SKU-HEAD-PRO', 'http://images.ecommerce.com/head-pro.jpg', 1, 1, NOW(), 'system'),
(3, 'Summer T-Shirt', 'Breathable lightweight organic cotton t-shirt', 29.99, 'SKU-TSHIRT-S', 'http://images.ecommerce.com/tshirt.jpg', 2, 1, NOW(), 'system')
ON DUPLICATE KEY UPDATE id=id;

-- Seed inventory levels matching products
USE `ecommerce_inventory`;

INSERT INTO `inventory` (id, product_id, quantity, created_at, created_by) VALUES
(1, 1, 100, NOW(), 'system'),
(2, 2, 250, NOW(), 'system'),
(3, 3, 50, NOW(), 'system')
ON DUPLICATE KEY UPDATE id=id;
