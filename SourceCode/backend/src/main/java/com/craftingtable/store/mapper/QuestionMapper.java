package com.craftingtable.store.mapper;

import com.craftingtable.store.dto.QuestionResponse;
import com.craftingtable.store.entity.Product;
import com.craftingtable.store.entity.ProductQuestion;
import com.craftingtable.store.entity.User;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
public class QuestionMapper {

    public QuestionResponse toResponse(ProductQuestion question) {
        if (question == null) {
            return null;
        }

        Product product = question.getProduct();
        User author = question.getUser();
        User admin = question.getAnsweredBy();

        return new QuestionResponse(
                question.getId(),
                product != null ? product.getId() : null,
                product != null ? product.getTitle() : null,
                author != null ? author.getId() : null,
                author != null ? author.getFullName() : null,
                question.getQuestionText(),
                question.getAnswerText(),
                admin != null ? admin.getFullName() : null,
                question.getStatus(),
                question.getCreatedAt(),
                question.getAnsweredAt()
        );
    }

    public List<QuestionResponse> toResponseList(List<ProductQuestion> questions) {
        if (questions == null || questions.isEmpty()) {
            return Collections.emptyList();
        }
        return questions.stream()
                .map(this::toResponse)
                .toList();
    }
}
