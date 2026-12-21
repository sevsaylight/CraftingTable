package com.craftingtable.store.dto;

import com.craftingtable.store.entity.UserRole;

import java.time.LocalDateTime;

public record UserResponse(
        Long id,
        String firebaseUid,
        String fullName,
        String email,
        UserRole role,
        LocalDateTime createdAt
) {}
