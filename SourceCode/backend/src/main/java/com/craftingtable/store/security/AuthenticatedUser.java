package com.craftingtable.store.security;

import com.craftingtable.store.entity.UserRole;

public record AuthenticatedUser(
        String uid,
        String email,
        String name,
        UserRole role
) {
    public boolean isAdmin() {
        return role == UserRole.ADMIN;
    }
}
