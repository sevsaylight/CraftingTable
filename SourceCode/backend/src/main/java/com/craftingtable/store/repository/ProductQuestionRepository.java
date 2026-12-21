package com.craftingtable.store.repository;

import com.craftingtable.store.entity.ProductQuestion;
import com.craftingtable.store.entity.QuestionStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {

    @EntityGraph(attributePaths = {"product", "user", "answeredBy"})
    List<ProductQuestion> findByProductIdOrderByCreatedAtDesc(Long productId);

    @EntityGraph(attributePaths = {"product", "user", "answeredBy"})
    List<ProductQuestion> findByStatusOrderByCreatedAtAsc(QuestionStatus status);

    @EntityGraph(attributePaths = {"product", "user", "answeredBy"})
    List<ProductQuestion> findAllByOrderByCreatedAtDesc();
}
