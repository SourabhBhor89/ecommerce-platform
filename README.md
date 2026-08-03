# E-Commerce Microservices Backend

This repository contains a **complete, production-ready, and containerized E-Commerce Backend** using Microservices Architecture. 

Built using Java 17, Spring Boot 3.4.x, Spring Cloud, Spring Security, JWT, Docker, MySQL, MapStruct, and JPA/Hibernate.

---

## Architecture Design

### High Level Design (HLD)
```mermaid
graph TD
    Client[Web/Mobile Client] -->|HTTP Requests| Gateway[API Gateway :8080]
    
    Gateway -->|Forward Public/Private| Auth[Auth Service :8081]
    Gateway -->|Forward /users/**| User[User Service :8082]
    Gateway -->|Forward /products/**| Product[Product Service :8083]
    Gateway -->|Forward /inventory/**| Inventory[Inventory Service :8084]
    Gateway -->|Forward /orders/**| Order[Order Service :8085]
    Gateway -->|Forward /notifications/**| Notification[Notification Service :8086]
    
    Discovery[Eureka Server :8761] <-->|Register & Discover| Gateway
    Discovery <-->|Register & Discover| Auth
    Discovery <-->|Register & Discover| User
    Discovery <-->|Register & Discover| Product
    Discovery <-->|Register & Discover| Inventory
    Discovery <-->|Register & Discover| Order
    Discovery <-->|Register & Discover| Notification
```

### Low Level Design (LLD) — Order Placement Sequence
```mermaid
sequenceDiagram
    autonumber
    Client ->> API Gateway: POST /api/v1/orders (with JWT)
    API Gateway ->> API Gateway: Validate JWT signature & claims
    API Gateway ->> Order Service: Forward request (with JWT & User Headers)
    
    Order Service ->> Product Service: Feign GET /api/v1/products/{id}
    Product Service -->> Order Service: Return Product Details (Price, SKU)
    
    Order Service ->> Inventory Service: Feign GET /api/v1/inventory/{id}
    Inventory Service -->> Order Service: Return Stock Level DTO
    
    alt Stock Available
        Order Service ->> Inventory Service: Feign PUT /api/v1/inventory/reduce/{id}
        Inventory Service -->> Order Service: Stock reduced successfully
        Order Service ->> Order Service: Calculate Grand Total & save Order (JPA)
        Order Service -->> Client: Return OrderResponse (201 Created)
    else Stock Unavailable
        Order Service -->> Client: Return Stock Unavailable Exception (400 Bad Request)
    end
```

---

## Folder Structure

```
ecommerce-backend/
├── common-library/         # Shared responses, exceptions, constants, and DTOs
├── config-server/          # Spring Cloud Config Server (Classpath native configs)
├── discovery-server/       # Eureka Service Discovery Server
├── api-gateway/            # Spring Cloud Gateway with JWT filters
├── auth-service/           # JWT login, registration, and refresh tokens
├── user-service/           # User profile management (CRUD)
├── product-service/        # Product and Category Catalog (CRUD & Search)
├── inventory-service/      # Inventory stock management, reduction & checks
├── order-service/          # Placing, cancelling, and viewing orders
├── notification-service/   # Simulates sending transactional email alerts
├── docker-compose.yml      # Starts MySQL database + all microservices
├── init-db.sql             # SQL script to set up MySQL database structures
└── postman_collection.json # Comprehensive collection to verify APIs
```

---

## Build & Deployment Guide

### Prerequisites
- Java 17 JDK installed.
- Maven 3.8+ installed.
- Docker & Docker Compose installed.

### Local Compilation
First, clean and compile the entire Maven multi-module structure:
```bash
mvn clean install -DskipTests
```

### Run using Docker Compose
Start the database service first to allow schemas to initialize:
```bash
docker-compose up -d mysql
```
Wait 10-15 seconds for MySQL to perform its health checks. Then build and spin up the remaining services:
```bash
docker-compose up --build -d
```

Verify service registration by visiting the Eureka dashboard:
[http://localhost:8761](http://localhost:8761)

---

## Swagger / OpenAPI Documentations

Once launched, Swagger docs for each service are accessible locally:
- **Auth Service:** [http://localhost:8081/swagger-ui.html](http://localhost:8081/swagger-ui.html)
- **User Service:** [http://localhost:8082/swagger-ui.html](http://localhost:8082/swagger-ui.html)
- **Product Service:** [http://localhost:8083/swagger-ui.html](http://localhost:8083/swagger-ui.html)
- **Inventory Service:** [http://localhost:8084/swagger-ui.html](http://localhost:8084/swagger-ui.html)
- **Order Service:** [http://localhost:8085/swagger-ui.html](http://localhost:8085/swagger-ui.html)
- **Notification Service:** [http://localhost:8086/swagger-ui.html](http://localhost:8086/swagger-ui.html)

---

## Testing Guide
Run service unit tests locally via Maven:
```bash
mvn test
```
This executes JUnit 5 and Mockito tests covering authentication, login validation, registration checks, and business logic.


##To up all the java services at once:
##You can start everything with one command:

docker compose up -d

##To rebuild Java services after code changes:

docker compose up -d --build

##To watch all service logs:

docker compose logs -f

##Or a particular service:

docker compose logs -f order-service

##to stop all services:

docker compose down  