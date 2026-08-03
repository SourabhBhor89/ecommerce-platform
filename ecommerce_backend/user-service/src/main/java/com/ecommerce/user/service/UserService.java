package com.ecommerce.user.service;

import com.ecommerce.user.dto.UserCreateRequest;
import com.ecommerce.user.dto.UserResponse;
import com.ecommerce.user.dto.UserUpdateRequest;
import com.ecommerce.user.entity.User;
import com.ecommerce.user.mapper.UserMapper;
import com.ecommerce.user.repository.UserRepository;
import com.ecommerce.common.enums.Role;
import com.ecommerce.common.exception.DuplicateResourceException;
import com.ecommerce.common.exception.UserNotFoundException;
import com.ecommerce.common.response.PagedResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * User service handling all user profile management operations.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    /**
     * Create a user profile record. Called internally by auth-service
     * immediately after a new user is registered, so both databases stay
     * in sync without any DB-level trigger.
     *
     * @param request the user data coming from auth-service
     * @return created UserResponse
     * @throws DuplicateResourceException if email already exists
     */
    @Transactional
    @Caching(
            put = {
                    @CachePut(value = "users", key = "#result.id"),
                    @CachePut(value = "usersByEmail", key = "#result.email")
            },
            evict = {
                    @CacheEvict(value = "userList", allEntries = true),
                    @CacheEvict(value = "userSearch", allEntries = true)
            }
    )
    public UserResponse createUser(UserCreateRequest request) {
        log.info("Creating user profile for email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            log.warn("User profile already exists for email: {}", request.getEmail());
            throw new DuplicateResourceException(
                    "User profile already exists for email: " + request.getEmail());
        }

        User user = User.builder()
                .id(request.getId())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(request.getPassword())
                .phone(request.getPhone())
                .role(Role.valueOf(request.getRole()))
                .active(true)
                .createdBy(request.getEmail())
                .build();

        user = userRepository.save(user);
        log.info("User profile created successfully with id: {}", user.getId());
        return userMapper.toResponse(user);
    }

    /**
     * Get a user by their ID.
     *
     * @param id the user ID
     * @return UserResponse DTO
     * @throws UserNotFoundException if user does not exist
     */
    @Transactional(readOnly = true)
    @Cacheable(
            value = "users",
            key = "#id"
    )
    public UserResponse getUserById(Long id) {
        log.debug("Fetching user by id: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
        return userMapper.toResponse(user);
    }

    /**
     * Get a user by their email address.
     *
     * @param email the user's email
     * @return UserResponse DTO
     */
    @Transactional(readOnly = true)
    @Cacheable(
            value = "usersByEmail",
            key = "#email"
    )
    public UserResponse getUserByEmail(String email) {
        log.debug("Fetching user by email: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User not found with email: " + email));
        return userMapper.toResponse(user);
    }

    /**
     * Get all users with pagination and sorting.
     *
     * @param page      page number (0-based)
     * @param size      page size
     * @param sortBy    field to sort by
     * @param direction sort direction (asc/desc)
     * @return PagedResponse of UserResponse
     */
    @Transactional(readOnly = true)
    @Cacheable(
            value = "userList",
            key = "#page + '_' + #size + '_' + #sortBy + '_' + #direction"
    )
    public PagedResponse<UserResponse> getAllUsers(int page, int size, String sortBy, String direction) {
        log.debug("Fetching all users — page: {}, size: {}", page, size);
        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<User> userPage = userRepository.findAll(pageable);

        List<UserResponse> userResponses = userPage.getContent()
                .stream()
                .map(userMapper::toResponse)
                .toList();

        return PagedResponse.of(
                userResponses,
                userPage.getNumber(),
                userPage.getSize(),
                userPage.getTotalElements(),
                userPage.getTotalPages(),
                userPage.isLast());
    }

    /**
     * Search users by keyword (name or email) with pagination.
     *
     * @param keyword   search term
     * @param page      page number
     * @param size      page size
     * @param sortBy    sort field
     * @param direction sort direction
     * @return PagedResponse of matching UserResponse objects
     */
    @Transactional(readOnly = true)
    @Cacheable(
            value = "userSearch",
            key = "#keyword + '_' + #page + '_' + #size + '_' + #sortBy + '_' + #direction"
    )
    public PagedResponse<UserResponse> searchUsers(String keyword, int page, int size,
                                                    String sortBy, String direction) {
        log.debug("Searching users with keyword: {}", keyword);
        Sort sort = direction.equalsIgnoreCase("asc")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<User> userPage = userRepository.searchUsers(keyword, pageable);

        List<UserResponse> userResponses = userPage.getContent()
                .stream()
                .map(userMapper::toResponse)
                .toList();

        return PagedResponse.of(
                userResponses,
                userPage.getNumber(),
                userPage.getSize(),
                userPage.getTotalElements(),
                userPage.getTotalPages(),
                userPage.isLast());
    }

    /**
     * Update a user's profile.
     *
     * @param id      the user ID to update
     * @param request the updated profile data
     * @return updated UserResponse
     */
    @Transactional
    @Caching(
            put = {
                    @CachePut(value = "users", key = "#result.id"),
                    @CachePut(value = "usersByEmail", key = "#result.email")
            },
            evict = {
                    @CacheEvict(value = "userList", allEntries = true),
                    @CacheEvict(value = "userSearch", allEntries = true)
            }
    )
    public UserResponse updateUser(Long id, UserUpdateRequest request) {
        log.info("Updating user id: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));

        // Check email uniqueness if changed
        if (request.getEmail() != null
                && !request.getEmail().equals(user.getEmail())
                && userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already in use: " + request.getEmail());
        }

        userMapper.updateUserFromRequest(request, user);
        user.setUpdatedBy("ADMIN");
        user.setActive(true);
        user = userRepository.save(user);
        log.info("User updated successfully: {}", id);
        return userMapper.toResponse(user);
    }

    /**
     * Soft-delete a user by marking them as inactive.
     *
     * @param id the user ID to delete
     */
    @Transactional
    @Caching(
            evict = {
                    @CacheEvict(value = "users", key = "#id"),
                    @CacheEvict(value = "usersByEmail", allEntries = true),
                    @CacheEvict(value = "userList", allEntries = true),
                    @CacheEvict(value = "userSearch", allEntries = true)
            }
    )
    public void deleteUser(Long id) {
        log.info("Deleting user id: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
        user.setActive(false);
        userRepository.save(user);
        log.info("User deactivated successfully: {}", id);
    }
}
