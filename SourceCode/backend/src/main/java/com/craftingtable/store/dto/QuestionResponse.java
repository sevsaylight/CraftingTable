package com.craftingtable.store.dto;

import com.craftingtable.store.entity.QuestionStatus;

import java.time.LocalDateTime;

public record QuestionResponse(
        Long id,
        Long productId,
        String productTitle,
        Long userId,
        String userName,
        String questionText,
        String answerText,
        String answeredByName,
        QuestionStatus status,
        LocalDateTime createdAt,
        LocalDateTime answeredAt
) {}
