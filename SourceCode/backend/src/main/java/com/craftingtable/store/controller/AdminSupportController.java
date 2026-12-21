package com.craftingtable.store.controller;

import com.craftingtable.store.dto.AnswerQuestionRequest;
import com.craftingtable.store.dto.QuestionResponse;
import com.craftingtable.store.entity.QuestionStatus;
import com.craftingtable.store.security.AuthenticatedUser;
import com.craftingtable.store.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/support/questions")
@PreAuthorize("hasRole('ADMIN')")
public class AdminSupportController {

    private final QuestionService questionService;

    public AdminSupportController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping
    public ResponseEntity<List<QuestionResponse>> listQuestions(
            @RequestParam(required = false) QuestionStatus status
    ) {
        return ResponseEntity.ok(questionService.getQuestionsForAdmin(status));
    }

    @PatchMapping("/{questionId}/answer")
    public ResponseEntity<QuestionResponse> answerQuestion(
            @PathVariable Long questionId,
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody AnswerQuestionRequest request
    ) {
        return ResponseEntity.ok(questionService.answerQuestion(questionId, currentUser, request));
    }
}
