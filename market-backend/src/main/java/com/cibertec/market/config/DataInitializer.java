package com.cibertec.market.config;

import com.cibertec.market.model.AccountSequence;
import com.cibertec.market.model.User;
import com.cibertec.market.repository.AccountSequenceRepository;
import com.cibertec.market.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer {

    private final AccountSequenceRepository repository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @EventListener(ApplicationReadyEvent.class)
    public void init() {

        if (!repository.existsById(1L)) {
            AccountSequence seq = new AccountSequence();
            seq.setId(1L);
            seq.setValue(10000000000L);
            repository.save(seq);
        }

        User admin = userRepository.findByUsername("admin");
        if (admin != null) {
            admin.setPassword(passwordEncoder.encode("123456"));
            userRepository.save(admin);
        }
    }
}