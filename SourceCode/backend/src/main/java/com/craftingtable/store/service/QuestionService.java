package com.craftingtable.store.service;

import com.craftingtable.store.dto.AnswerQuestionRequest;
import com.craftingtable.store.dto.AskQuestionRequest;
import com.craftingtable.store.dto.QuestionResponse;
import com.craftingtable.store.entity.Product;
import com.craftingtable.store.entity.ProductQuestion;
import com.craftingtable.store.entity.User;
import com.craftingtable.store.entity.QuestionStatus;
import com.craftingtable.store.exception.BadRequest;
import com.craftingtable.store.exception.ResourceNotFound;
import com.craftingtable.store.mapper.QuestionMapper;
import com.craftingtable.store.repository.ProductQuestionRepository;
import com.craftingtable.store.repository.ProductRepository;
import com.craftingtable.store.repository.UserRepository;
import com.craftingtable.store.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class QuestionService {

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final QuestionMapper questionMapper;

    public QuestionService(
            ProductQuestionRepository questionRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            QuestionMapper questionMapper
    ) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.questionMapper = questionMapper;
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getQuestionsByProduct(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFound("Product not found with ID: " + productId);
        }

        List<ProductQuestion> questions = questionRepository.findByProductIdOrderByCreatedAtDesc(productId);
        return questionMapper.toResponseList(questions);
    }

    @Transactional
    public QuestionResponse askQuestion(
            Long productId,
            AuthenticatedUser currentUser,
            AskQuestionRequest request
    ) {
        User user = getCurrentUserEntity(currentUser);
        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFound("Active product not found with ID: " + productId));

        ProductQuestion question = new ProductQuestion();
        question.setProduct(product);
        question.setUser(user);
        question.setQuestionText(request.questionText().trim());
        question.setStatus(QuestionStatus.PENDING);

        return questionMapper.toResponse(questionRepository.save(question));
    }

    @Transactional(readOnly = true)
    public List<QuestionResponse> getQuestionsForAdmin(QuestionStatus status) {
        List<ProductQuestion> questions = status != null
                ? questionRepository.findByStatusOrderByCreatedAtAsc(status)
                : questionRepository.findAllByOrderByCreatedAtDesc();
        return questionMapper.toResponseList(questions);
    }

    @Transactional
    public QuestionResponse answerQuestion(
            Long questionId,
            AuthenticatedUser currentUser,
            AnswerQuestionRequest request
    ) {
        User admin = getCurrentUserEntity(currentUser);
        ProductQuestion question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFound("Question not found with ID: " + questionId));

        question.setAnswerText(request.answerText().trim());
        question.setAnsweredBy(admin);
        question.setStatus(QuestionStatus.ANSWERED);
        question.setAnsweredAt(LocalDateTime.now());

        return questionMapper.toResponse(questionRepository.save(question));
    }

    private User getCurrentUserEntity(AuthenticatedUser currentUser) {
        if (currentUser == null || currentUser.uid() == null || currentUser.uid().isBlank()) {
            throw new BadRequest("Authenticated user information is missing.");
        }
        return userRepository.findByFirebaseUid(currentUser.uid())
                .orElseThrow(() -> new ResourceNotFound("User profile not found."));
    }
}
