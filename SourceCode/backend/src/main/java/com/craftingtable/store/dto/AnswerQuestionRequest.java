package com.craftingtable.store.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnswerQuestionRequest(
        @NotBlank(message = "Answer text is required.")
        @Size(min = 2, max = 2000, message = "Answer must be between 2 and 2000 characters.")
        String answerText
) {}
