package com.ecommerce.auth.service;

import com.ecommerce.auth.client.UserServiceClient;
import com.ecommerce.auth.client.dto.UserCreateRequest;
import com.ecommerce.auth.dto.LoginRequest;
import com.ecommerce.auth.dto.RefreshTokenRequest;
import com.ecommerce.auth.dto.RegisterRequest;
import com.ecommerce.auth.dto.TokenResponse;
import com.ecommerce.auth.entity.RefreshToken;
import com.ecommerce.auth.entity.User;
import com.ecommerce.auth.repository.UserRepository;
import com.ecommerce.auth.security.JwtService;
import com.ecommerce.common.enums.Role;
import com.ecommerce.common.exception.DuplicateResourceException;
import com.ecommerce.common.exception.UnauthorizedException;
import com.ecommerce.common.exception.UserNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Core authentication service handling registration, login, token refresh, and logout.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final AuthenticationManager authenticationManager;
    private final UserServiceClient userServiceClient;
    /**
     * Register a new customer user.
     *
     * @param request registration details
     * @return TokenResponse with access and refresh tokens
     * @throws DuplicateResourceException if email is already registered
     */
    @Transactional
    public TokenResponse register(RegisterRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            log.warn("Registration failed — email already exists: {}", request.getEmail());
            throw new DuplicateResourceException(
                    "Email already registered: " + request.getEmail());
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(Role.ROLE_CUSTOMER)
                .active(true)
                .createdBy(request.getEmail())
                .build();

        user = userRepository.save(user);
        log.info("User registered successfully: {}", user.getId());

        // Sync the new user profile to user-service via REST.
        // Uses a fallback so registration succeeds even if user-service is temporarily down.
        UserCreateRequest userCreateRequest = UserCreateRequest.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .password(user.getPassword())
                .phone(user.getPhone())
                .role(user.getRole().name())
                .build();

        try {
            userServiceClient.createUserProfile(userCreateRequest);
            log.info("User profile synced to user-service for id: {}", user.getId());
        } catch (Exception e) {
            log.error("Failed to sync user profile to user-service for id: {}. Cause: {}",
                    user.getId(), e.getMessage());
        }

        return generateTokenResponse(user);
    }

    /**
     * Authenticate user credentials and issue JWT tokens.
     *
     * @param request login credentials
     * @return TokenResponse with access and refresh tokens
     * @throws UnauthorizedException if credentials are invalid
     */
    @Transactional
    public TokenResponse login(LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(), request.getPassword()));
        } catch (BadCredentialsException e) {
            log.warn("Login failed for email: {}", request.getEmail());
            throw new UnauthorizedException("Invalid email or password");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UserNotFoundException(request.getEmail()));

        log.info("User logged in successfully: {}", user.getId());
        return generateTokenResponse(user);
    }

    /**
     * Issue a new access token using a valid refresh token.
     *
     * @param request containing the refresh token string
     * @return new TokenResponse with fresh access token
     */
    @Transactional
    public TokenResponse refreshToken(RefreshTokenRequest request) {
        log.debug("Refresh token request received");

        RefreshToken refreshToken = refreshTokenService.validateRefreshToken(request.getRefreshToken());
        User user = refreshToken.getUser();

        String accessToken = jwtService.generateToken(
                user.getEmail(), user.getRole().name(), user.getId());

        log.debug("Access token refreshed for user: {}", user.getEmail());

        return TokenResponse.of(
                accessToken,
                refreshToken.getToken(),
                jwtService.getJwtExpiration(),
                user.getId(),
                user.getEmail(),
                user.getRole().name());
    }

    /**
     * Logout a user by revoking their refresh tokens.
     *
     * @param email the user's email
     */
    @Transactional
    public void logout(String email) {
        log.info("Logout request for email: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException(email));
        refreshTokenService.revokeUserTokens(user);
        log.info("User logged out successfully: {}", email);
    }

    private TokenResponse generateTokenResponse(User user) {
        String accessToken = jwtService.generateToken(
                user.getEmail(), user.getRole().name(), user.getId());
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);

        return TokenResponse.of(
                accessToken,
                refreshToken.getToken(),
                jwtService.getJwtExpiration(),
                user.getId(),
                user.getEmail(),
                user.getRole().name());
    }
}
