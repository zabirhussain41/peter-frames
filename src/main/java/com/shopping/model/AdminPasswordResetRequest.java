package com.shopping.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "admin_password_reset_requests")
public class AdminPasswordResetRequest {

    @Id
    @Column(nullable = false, length = 36, updatable = false)
    private String resetId;

    @Column(nullable = false, updatable = false)
    private LocalDateTime appliedAt = LocalDateTime.now();

    protected AdminPasswordResetRequest() {
    }

    public AdminPasswordResetRequest(String resetId) {
        this.resetId = resetId;
    }

    public String getResetId() {
        return resetId;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }
}
