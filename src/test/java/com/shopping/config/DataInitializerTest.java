package com.shopping.config;

import com.shopping.model.AdminPasswordResetRequest;
import com.shopping.model.User;
import com.shopping.repository.AdminPasswordResetRequestRepository;
import com.shopping.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.ApplicationArguments;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DataInitializerTest {

    private static final String RESET_ID = "c5522e36-f679-49e7-9fde-4f29784bc95f";
    private static final String RESET_PASSWORD = "correct-horse-battery-staple";

    @Mock
    private UserRepository users;

    @Mock
    private AdminPasswordResetRequestRepository resetRequests;

    @Mock
    private PasswordEncoder passwordEncoder;

    private DataInitializer initializer;

    @BeforeEach
    void setUp() {
        initializer = new DataInitializer(users, resetRequests, passwordEncoder);
        ReflectionTestUtils.setField(initializer, "adminResetEnabled", true);
        ReflectionTestUtils.setField(initializer, "adminResetId", RESET_ID);
        ReflectionTestUtils.setField(initializer, "adminResetUsername", "admin");
        ReflectionTestUtils.setField(initializer, "adminResetPassword", RESET_PASSWORD);
    }

    @Test
    void resetsOnlyTheNamedExistingAdminAndRecordsTheResetId() {
        User admin = new User();
        admin.setUsername("admin");
        admin.setRole("ADMIN");
        admin.setPassword("old-hash");
        when(resetRequests.existsById(RESET_ID)).thenReturn(false);
        when(users.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(passwordEncoder.encode(RESET_PASSWORD)).thenReturn("new-hash");

        initializer.run(mock(ApplicationArguments.class));

        assertEquals("new-hash", admin.getPassword());
        verify(users).save(admin);
        verify(resetRequests).save(argThat(request -> RESET_ID.equals(request.getResetId())));
    }

    @Test
    void doesNotApplyAResetIdMoreThanOnce() {
        when(resetRequests.existsById(RESET_ID)).thenReturn(true);

        initializer.run(mock(ApplicationArguments.class));

        verifyNoInteractions(users, passwordEncoder);
        verify(resetRequests, never()).save(any(AdminPasswordResetRequest.class));
    }

    @Test
    void refusesToResetANonAdminAccount() {
        User regularUser = new User();
        regularUser.setUsername("admin");
        regularUser.setRole("USER");
        when(resetRequests.existsById(RESET_ID)).thenReturn(false);
        when(users.findByUsername("admin")).thenReturn(Optional.of(regularUser));

        assertThrows(IllegalStateException.class,
                () -> initializer.run(mock(ApplicationArguments.class)));

        verify(users, never()).save(any(User.class));
        verify(resetRequests, never()).save(any(AdminPasswordResetRequest.class));
        verifyNoInteractions(passwordEncoder);
    }

    @Test
    void rejectsShortResetPasswordsBeforeChangingTheAccount() {
        ReflectionTestUtils.setField(initializer, "adminResetPassword", "short");

        assertThrows(IllegalStateException.class,
                () -> initializer.run(mock(ApplicationArguments.class)));

        verifyNoInteractions(users, resetRequests, passwordEncoder);
    }

    @Test
    void preservesExistingAdminPasswordWhenResetIsDisabled() {
        ReflectionTestUtils.setField(initializer, "adminResetEnabled", false);
        User admin = new User();
        admin.setUsername("admin");
        admin.setRole("ADMIN");
        admin.setPassword("existing-hash");
        when(users.findByUsername("admin")).thenReturn(Optional.of(admin));

        initializer.run(mock(ApplicationArguments.class));

        assertEquals("existing-hash", admin.getPassword());
        verify(users, never()).save(any(User.class));
        verifyNoInteractions(resetRequests, passwordEncoder);
    }

    @Test
    void rejectsConfiguredAdminUsernameOwnedByRegularUser() {
        ReflectionTestUtils.setField(initializer, "adminResetEnabled", false);
        User regularUser = new User();
        regularUser.setUsername("admin");
        regularUser.setRole("USER");
        when(users.findByUsername("admin")).thenReturn(Optional.of(regularUser));

        assertThrows(IllegalStateException.class,
                () -> initializer.run(mock(ApplicationArguments.class)));

        verify(users, never()).save(any(User.class));
        verifyNoInteractions(resetRequests, passwordEncoder);
    }
}
