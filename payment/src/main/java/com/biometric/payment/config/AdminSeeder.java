package com.biometric.payment.config;

import com.biometric.payment.model.User;
import com.biometric.payment.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@Configuration
public class AdminSeeder {

    @Value("${admin.phone:admin}")
    private String adminPhone;

    @Value("${admin.password:admin123}")
    private String adminPassword;

    @Bean
    CommandLineRunner seedAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByPhone(adminPhone).isEmpty()) {
                User admin = new User();
                admin.setName("System Admin");
                admin.setPhone(adminPhone);
                admin.setPassword(passwordEncoder.encode(adminPassword));
                admin.setRole("ADMIN");
                admin.setWalletBalance(0.0);
                userRepository.save(admin);
                log.info("Admin account created: phone={}", adminPhone);
            } else {
                log.info("Admin account already exists: phone={}", adminPhone);
            }
        };
    }
}
