package com.ecommerce.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Internal request DTO used by auth-service to create a matching user profile
 * in user-service immediately after registration.
 * This endpoint is internal-only and not exposed through the API gateway.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserCreateRequest {

    /**
     * Must match the ID already saved in ecommerce_auth.users so both
     * services reference the same user by the same primary key.
     */
    @NotNull(message = "User ID is required")
    private Long id;

    @NotBlank(message = "First name is required")
    @Size(min = 2, max = 100)
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(min = 2, max = 100)
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email format is invalid")
    private String email;

    /** BCrypt-encoded password copied from auth-service. */
    @NotBlank(message = "Password is required")
    private String password;

    private String phone;

    @NotBlank(message = "Role is required")
    private String role;
}
