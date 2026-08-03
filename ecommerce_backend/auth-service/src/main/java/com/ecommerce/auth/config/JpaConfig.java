package com.ecommerce.auth.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * JPA Auditing configuration for automatic createdAt/updatedAt population.
 */
@Configuration
@EnableJpaAuditing
public class JpaConfig {
}
