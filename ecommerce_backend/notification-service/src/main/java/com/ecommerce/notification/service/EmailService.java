package com.ecommerce.notification.service;

import com.ecommerce.notification.dto.EmailRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * Email Service simulating sending SMTP transactional emails.
 */
@Slf4j
@Service
public class EmailService {

    /**
     * Send email simulation.
     *
     * @param request email recipient, subject, and content
     */
    public void sendEmail(EmailRequest request) {
        log.info("--------------------------------------------------");
        log.info("SIMULATING EMAIL TRANSMISSION");
        log.info("Recipient: {}", request.getToEmail());
        log.info("Subject  : {}", request.getSubject());
        log.info("Content  :\n{}", request.getBody());
        log.info("STATUS   : Sent successfully");
        log.info("--------------------------------------------------");
    }
}
