package com.ecommerce.notification.controller;

import com.ecommerce.notification.dto.EmailRequest;
import com.ecommerce.notification.service.EmailService;
import com.ecommerce.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST controller for Notification Service.
 */
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Tag(name = "Notification Management", description = "APIs for sending email alerts")
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {

    private final EmailService emailService;

    @PostMapping("/send-email")
    @Operation(summary = "Send custom transactional email alert")
    public ResponseEntity<ApiResponse<Void>> sendEmail(@Valid @RequestBody EmailRequest request) {
        emailService.sendEmail(request);
        return ResponseEntity.ok(ApiResponse.success("Email sent simulation successful", null));
    }
}
