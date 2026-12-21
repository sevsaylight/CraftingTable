package com.craftingtable.store.controller;

import com.craftingtable.store.dto.AskQuestionRequest;
import com.craftingtable.store.dto.QuestionResponse;
import com.craftingtable.store.security.AuthenticatedUser;
import com.craftingtable.store.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/catalog/{productId}/questions")
public class ProductQuestionController {

    private final QuestionService questionService;

    public ProductQuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping
    public ResponseEntity<List<QuestionResponse>> getProductQuestions(@PathVariable Long productId) {
        return ResponseEntity.ok(questionService.getQuestionsByProduct(productId));
    }

    @PostMapping
    public ResponseEntity<QuestionResponse> askQuestion(
            @PathVariable Long productId,
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody AskQuestionRequest request
    ) {
        QuestionResponse created = questionService.askQuestion(productId, currentUser, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
