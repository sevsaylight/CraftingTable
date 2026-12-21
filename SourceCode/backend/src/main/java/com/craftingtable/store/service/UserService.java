package com.craftingtable.store.service;

import com.craftingtable.store.dto.UserResponse;
import com.craftingtable.store.entity.User;
import com.craftingtable.store.entity.UserRole;
import com.craftingtable.store.exception.BadRequest;
import com.craftingtable.store.exception.Conflict;
import com.craftingtable.store.exception.ResourceNotFound;
import com.craftingtable.store.repository.UserRepository;
import com.craftingtable.store.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional
    public UserResponse syncUser(AuthenticatedUser currentUser, String preferredName) {
        if (currentUser == null || currentUser.uid() == null || currentUser.uid().isBlank()) {
            throw new BadRequest("Authenticated user information is missing.");
        }

        String normalizedEmail = currentUser.email().trim().toLowerCase(Locale.ROOT);
        if (normalizedEmail.isEmpty()) {
            throw new BadRequest("Firebase account does not contain an email address.");
        }

        String resolvedName = resolveFullName(preferredName, currentUser.name(), normalizedEmail);

        Optional<User> existingByUid = userRepository.findByFirebaseUid(currentUser.uid());
        if (existingByUid.isPresent()) {
            User user = existingByUid.get();

            if (!user.getEmail().equalsIgnoreCase(normalizedEmail)) {
                if (userRepository.existsByEmail(normalizedEmail)) {
                    throw new Conflict("Another account is already using email: " + normalizedEmail);
                }
                user.setEmail(normalizedEmail);
            }

            boolean hasExplicitName = preferredName != null && !preferredName.isBlank();
            if (hasExplicitName || user.getFullName() == null || user.getFullName().isBlank()) {
                user.setFullName(resolvedName);
            }

            return toResponse(userRepository.save(user));
        }

        Optional<User> existingByEmail = userRepository.findByEmail(normalizedEmail);
        if (existingByEmail.isPresent()) {
            throw new Conflict("An account with email '" + normalizedEmail + "' already exists.");
        }

        User newUser = new User();
        newUser.setFirebaseUid(currentUser.uid());
        newUser.setEmail(normalizedEmail);
        newUser.setFullName(resolvedName);
        newUser.setRole(UserRole.USER);

        return toResponse(userRepository.save(newUser));
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(AuthenticatedUser currentUser) {
        if (currentUser == null || currentUser.uid() == null || currentUser.uid().isBlank()) {
            throw new BadRequest("Authenticated user information is missing.");
        }

        User user = userRepository.findByFirebaseUid(currentUser.uid())
                .orElseThrow(() -> new ResourceNotFound("User profile not found. Call /api/account/sync first."));
        return toResponse(user);
    }

    private String resolveFullName(String preferredName, String tokenName, String email) {
        String candidate;
        if (preferredName != null && !preferredName.isBlank()) {
            candidate = preferredName.trim();
        } else if (tokenName != null && !tokenName.isBlank()) {
            candidate = tokenName.trim();
        } else {
            int atIndex = email.indexOf('@');
            candidate = atIndex > 0 ? email.substring(0, atIndex) : email;
        }
        return candidate.length() > 120 ? candidate.substring(0, 120) : candidate;
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirebaseUid(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}

