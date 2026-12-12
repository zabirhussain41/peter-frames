package com.shopping.repository;

import com.shopping.model.AdminPasswordResetRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminPasswordResetRequestRepository
        extends JpaRepository<AdminPasswordResetRequest, String> {
}
