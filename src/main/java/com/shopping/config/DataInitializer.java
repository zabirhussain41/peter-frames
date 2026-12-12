package com.shopping.config;

import com.shopping.model.AdminPasswordResetRequest;
import com.shopping.model.User;
import com.shopping.repository.AdminPasswordResetRequestRepository;
import com.shopping.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final AdminPasswordResetRequestRepository resetRequestRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.seed.username:admin}")
    private String adminUsername;

    @Value("${admin.seed.password:}")
    private String adminPassword;

    @Value("${admin.seed.email:admin@example.com}")
    private String adminEmail;

    @Value("${admin.reset.enabled:false}")
    private boolean adminResetEnabled;

    @Value("${admin.reset.id:}")
    private String adminResetId;

    @Value("${admin.reset.username:}")
    private String adminResetUsername;

    @Value("${admin.reset.password:}")
    private String adminResetPassword;

    public DataInitializer(
            UserRepository userRepository,
            AdminPasswordResetRequestRepository resetRequestRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.resetRequestRepository = resetRequestRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (adminResetEnabled) {
            resetAdminPassword();
            return;
        }

        User configuredAdmin = userRepository.findByUsername(adminUsername).orElse(null);
        if (configuredAdmin != null) {
            if (!"ADMIN".equals(configuredAdmin.getRole())) {
                throw new IllegalStateException(
                        "Configured admin username already belongs to a non-admin user");
            }
            return;
        }

        User admin = new User();
        admin.setUsername(adminUsername);
        admin.setEmail(adminEmail);
        admin.setPassword(passwordEncoder.encode(seedPassword()));
        admin.setFullName("Administrator");
        admin.setRole("ADMIN");
        userRepository.save(admin);
        log.info("Seeded admin user '{}'", adminUsername);
    }

    private String seedPassword() {
        if (adminPassword != null && !adminPassword.isBlank()) return adminPassword;

        log.warn("No ADMIN_PASSWORD configured; generated a password for admin user '{}'. "
                + "Set ADMIN_PASSWORD to choose a password.", adminUsername);
        return "Admin@" + UUID.randomUUID().toString().substring(0, 8);
    }

    private void resetAdminPassword() {
        if (adminResetId == null || adminResetId.isBlank()
                || adminResetUsername == null || adminResetUsername.isBlank()
                || adminResetPassword == null || adminResetPassword.isBlank()) {
            throw new IllegalStateException(
                    "Admin password reset requires ADMIN_RESET_ID, ADMIN_RESET_USERNAME, and ADMIN_RESET_PASSWORD");
        }
        if (adminResetPassword.length() < 12
                || adminResetPassword.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new IllegalStateException(
                        "Admin reset password must be at least 12 characters "
                                + "and no more than 72 UTF-8 bytes");
        }

        final String resetId;
        try {
            resetId = UUID.fromString(adminResetId).toString();
        } catch (IllegalArgumentException exception) {
            throw new IllegalStateException("ADMIN_RESET_ID must be a UUID", exception);
        }

        if (resetRequestRepository.existsById(resetId)) {
            log.info("Admin password reset request was already applied; no changes made");
            return;
        }

        User admin = userRepository.findByUsername(adminResetUsername)
                .orElseThrow(() -> new IllegalStateException(
                        "Admin reset target must be an existing administrator"));
        if (!"ADMIN".equals(admin.getRole())) {
            throw new IllegalStateException("Admin reset target must be an existing administrator");
        }

        admin.setPassword(passwordEncoder.encode(adminResetPassword));
        userRepository.save(admin);
        resetRequestRepository.save(new AdminPasswordResetRequest(resetId));
        log.info("One-time admin password reset applied; remove ADMIN_RESET_* settings");
    }
}
