package com.craftingtable.store.service;

import com.craftingtable.store.dto.CreateProductRequest;
import com.craftingtable.store.dto.ProductResponse;
import com.craftingtable.store.entity.Category;
import com.craftingtable.store.entity.Product;
import com.craftingtable.store.exception.BadRequest;
import com.craftingtable.store.exception.Conflict;
import com.craftingtable.store.exception.ResourceNotFound;
import com.craftingtable.store.mapper.ProductMapper;
import com.craftingtable.store.repository.CategoryRepository;
import com.craftingtable.store.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    public CatalogService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ProductMapper productMapper
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getActiveProducts(
            Long categoryId,
            String categorySlug,
            String query,
            String sort
    ) {
        Specification<Product> specification = (root, criteriaQuery, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("active")));

            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            if (categorySlug != null && !categorySlug.isBlank()) {
                String normalizedSlug = categorySlug.trim().toLowerCase(Locale.ROOT);
                predicates.add(cb.equal(cb.lower(root.get("category").get("slug")), normalizedSlug));
            }

            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                Predicate titleMatch = cb.like(cb.lower(root.get("title")), pattern);
                Predicate authorMatch = cb.like(cb.lower(root.get("authorOrCreator")), pattern);
                Predicate skuMatch = cb.like(cb.lower(root.get("sku")), pattern);
                predicates.add(cb.or(titleMatch, authorMatch, skuMatch));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        List<Product> products = productRepository.findAll(specification, resolveSort(sort));
        return productMapper.toResponseList(products);
    }

    @Transactional(readOnly = true)
    public ProductResponse getActiveProductById(Long productId) {
        Product product = productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() -> new ResourceNotFound("Product not found with ID: " + productId));
        return productMapper.toResponse(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProductsForAdmin() {
        return productMapper.toResponseList(productRepository.findAllByOrderByCreatedAtDesc());
    }

    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        String normalizedSku = request.sku().trim();
        if (productRepository.existsBySku(normalizedSku)) {
            throw new Conflict("A product with SKU '" + normalizedSku + "' already exists.");
        }

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFound("Category not found with ID: " + request.categoryId()));

        Product product = new Product();
        product.setCategory(category);
        product.setSku(normalizedSku);
        product.setTitle(request.title().trim());
        product.setAuthorOrCreator(request.authorOrCreator().trim());
        product.setDescription(request.description().trim());
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());
        product.setImageUrl(normalizeBlankToNull(request.imageUrl()));
        product.setActive(request.active() != null ? request.active() : Boolean.TRUE);

        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateProduct(Long productId, CreateProductRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFound("Product not found with ID: " + productId));

        String normalizedSku = request.sku().trim();
        if (productRepository.existsBySkuAndIdNot(normalizedSku, productId)) {
            throw new Conflict("Another product already uses SKU '" + normalizedSku + "'.");
        }

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFound("Category not found with ID: " + request.categoryId()));

        product.setCategory(category);
        product.setSku(normalizedSku);
        product.setTitle(request.title().trim());
        product.setAuthorOrCreator(request.authorOrCreator().trim());
        product.setDescription(request.description().trim());
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());

        if (request.imageUrl() != null) {
            product.setImageUrl(normalizeBlankToNull(request.imageUrl()));
        }
        if (request.active() != null) {
            product.setActive(request.active());
        }

        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse setProductActive(Long productId, boolean active) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFound("Product not found with ID: " + productId));
        product.setActive(active);
        return productMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateProductImage(Long productId, String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) {
            throw new BadRequest("Image URL is required.");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFound("Product not found with ID: " + productId));
        product.setImageUrl(imageUrl.trim());
        return productMapper.toResponse(productRepository.save(product));
    }

    private Sort resolveSort(String sort) {
        if (sort == null || sort.isBlank()) {
            return Sort.by(Sort.Direction.DESC, "createdAt");
        }
        return switch (sort.trim().toLowerCase(Locale.ROOT)) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "title_asc" -> Sort.by(Sort.Direction.ASC, "title");
            case "oldest" -> Sort.by(Sort.Direction.ASC, "createdAt");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    private String normalizeBlankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
