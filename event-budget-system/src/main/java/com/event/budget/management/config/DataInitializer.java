package com.event.budget.management.config;

import com.event.budget.management.entity.User;
import com.event.budget.management.entity.enums.RoleType;
import com.event.budget.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUser("admin", "admin@example.com", "Default Admin", "admin123", RoleType.ADMIN);
        seedUser("manager", "manager@example.com", "Default Manager", "manager123", RoleType.MANAGER);
        seedUser("coordinator", "coordinator@example.com", "Default Coordinator", "coord123", RoleType.COORDINATOR);
    }

    private void seedUser(String username, String email, String fullName, String rawPassword, RoleType role) {
        if (!userRepository.existsByUsername(username)) {
            User u = User.builder()
                    .username(username)
                    .email(email)
                    .fullName(fullName)
                    .password(passwordEncoder.encode(rawPassword))
                    .role(role)
                    .build();
            userRepository.save(u);
            log.info("Seeded default {} user '{}'", role, username);
        }
    }
}
