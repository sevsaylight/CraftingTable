package com.craftingtable.store.controller;

import com.craftingtable.store.dto.UserResponse;
import com.craftingtable.store.security.AuthenticatedUser;
import com.craftingtable.store.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final UserService userService;

    public AccountController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/sync")
    public ResponseEntity<UserResponse> syncAccount(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody(required = false) SyncAccountRequest request
    ) {
        String preferredName = request != null ? request.fullName() : null;
        return ResponseEntity.ok(userService.syncUser(currentUser, preferredName));
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getProfile(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(userService.getCurrentUser(currentUser));
    }

    public record SyncAccountRequest(
            @Size(max = 120, message = "Full name cannot exceed 120 characters.")
            String fullName
    ) {}
}

