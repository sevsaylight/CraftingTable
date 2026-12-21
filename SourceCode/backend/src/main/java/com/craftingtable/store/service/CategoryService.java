package com.craftingtable.store.service;

import com.craftingtable.store.dto.CategoryResponse;
import com.craftingtable.store.entity.Category;
import com.craftingtable.store.exception.BadRequest;
import com.craftingtable.store.exception.ResourceNotFound;
import com.craftingtable.store.mapper.ProductMapper;
import com.craftingtable.store.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    public CategoryService(CategoryRepository categoryRepository, ProductMapper productMapper) {
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        List<Category> categories = categoryRepository.findAllByOrderByNameAsc();
        return productMapper.toCategoryResponseList(categories);
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategoryBySlug(String slug) {
        if (slug == null || slug.isBlank()) {
            throw new BadRequest("Category slug is required.");
        }

        String normalizedSlug = slug.trim().toLowerCase(Locale.ROOT);
        Category category = categoryRepository.findBySlug(normalizedSlug)
                .orElseThrow(() -> new ResourceNotFound("Category not found for slug: " + normalizedSlug));
        return productMapper.toCategoryResponse(category);
    }
}
