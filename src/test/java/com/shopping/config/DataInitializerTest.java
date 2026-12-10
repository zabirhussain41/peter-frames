package com.shopping.config;

import com.shopping.model.User;
import com.shopping.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.ApplicationArguments;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

class DataInitializerTest {

    @Test
    void resetsConfiguredAdminPasswordWhenEnabled() {
        UserRepository users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        User admin = new User();
        admin.setUsername("admin");
        admin.setRole("ADMIN");
        admin.setPassword("old-hash");

        when(users.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(encoder.encode("new-password")).thenReturn("new-hash");

        DataInitializer initializer = new DataInitializer(users, encoder);
        ReflectionTestUtils.setField(initializer, "adminUsername", "admin");
        ReflectionTestUtils.setField(initializer, "adminPassword", "new-password");
        ReflectionTestUtils.setField(initializer, "resetExistingPassword", true);

        initializer.run(mock(ApplicationArguments.class));

        assertEquals("new-hash", admin.getPassword());
        verify(users).save(admin);
    }

    @Test
    void preservesConfiguredAdminPasswordWhenResetIsDisabled() {
        UserRepository users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        User admin = new User();
        admin.setUsername("admin");
        admin.setRole("ADMIN");
        admin.setPassword("existing-hash");

        when(users.findByUsername("admin")).thenReturn(Optional.of(admin));

        DataInitializer initializer = new DataInitializer(users, encoder);
        ReflectionTestUtils.setField(initializer, "adminUsername", "admin");

        initializer.run(mock(ApplicationArguments.class));

        assertEquals("existing-hash", admin.getPassword());
        verify(users, never()).save(any());
        verifyNoInteractions(encoder);
    }
}
