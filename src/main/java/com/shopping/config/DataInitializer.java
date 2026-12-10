package com.shopping.config;

import com.shopping.model.User;
import com.shopping.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.seed.username:admin}")
    private String adminUsername;

    @Value("${admin.seed.password:}")
    private String adminPassword;

    @Value("${admin.seed.email:admin@example.com}")
    private String adminEmail;

    @Value("${admin.seed.reset-existing-password:false}")
    private boolean resetExistingPassword;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        User configuredAdmin = userRepository.findByUsername(adminUsername).orElse(null);
        if (configuredAdmin != null) {
            if (!"ADMIN".equals(configuredAdmin.getRole())) {
                throw new IllegalStateException(
                    "Configured admin username already belongs to a non-admin user");
            }
            if (resetExistingPassword) {
                configuredAdmin.setPassword(passwordEncoder.encode(seedPassword()));
                userRepository.save(configuredAdmin);
                log.info("Reset password for configured admin user '{}'", adminUsername);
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
        return "Admin@" + java.util.UUID.randomUUID().toString().substring(0, 8);
    }
}
