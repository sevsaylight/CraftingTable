package com.craftingtable.store.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AskQuestionRequest(
        @NotBlank(message = "Question text is required.")
        @Size(min = 5, max = 1000, message = "Question must be between 5 and 1000 characters.")
        String questionText
) {}
