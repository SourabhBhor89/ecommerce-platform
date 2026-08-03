package com.ecommerce.user.mapper;

import com.ecommerce.user.dto.UserResponse;
import com.ecommerce.user.dto.UserUpdateRequest;
import com.ecommerce.user.entity.User;
import org.springframework.stereotype.Component;

/**
 * Manual mapper for User entity ↔ DTOs.
 * Implemented as a plain Spring @Component to avoid MapStruct annotation
 * processing issues across different build environments (Maven vs IntelliJ).
 */
@Component
public class UserMapper {

    /**
     * Maps a User entity to a UserResponse DTO.
     */
    public UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }
        return UserResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .address(user.getAddress())
                .city(user.getCity())
                .state(user.getState())
                .zipCode(user.getZipCode())
                .country(user.getCountry())
                .role(user.getRole().name())
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }

    /**
     * Updates a User entity in-place from a UserUpdateRequest.
     * Fields not present in the request (password, role, id, audit fields)
     * are intentionally left untouched.
     */
    public void updateUserFromRequest(UserUpdateRequest request, User user) {
        if (request == null) {
            return;
        }
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null)  user.setLastName(request.getLastName());
        if (request.getEmail() != null)     user.setEmail(request.getEmail());
        if (request.getPhone() != null)     user.setPhone(request.getPhone());
        if (request.getAddress() != null)   user.setAddress(request.getAddress());
        if (request.getCity() != null)      user.setCity(request.getCity());
        if (request.getState() != null)     user.setState(request.getState());
        if (request.getZipCode() != null)   user.setZipCode(request.getZipCode());
        if (request.getCountry() != null)   user.setCountry(request.getCountry());
    }
}
