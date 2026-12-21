package com.craftingtable.store.service;

import com.craftingtable.store.dto.UpdateStockRequest;
import com.craftingtable.store.dto.ProductResponse;
import com.craftingtable.store.entity.Product;
import com.craftingtable.store.exception.BadRequest;
import com.craftingtable.store.exception.ResourceNotFound;
import com.craftingtable.store.mapper.ProductMapper;
import com.craftingtable.store.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InventoryService {

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    public InventoryService(ProductRepository productRepository, ProductMapper productMapper) {
        this.productRepository = productRepository;
        this.productMapper = productMapper;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getInventorySnapshot(Integer maxStock) {
        List<Product> products;
        if (maxStock != null) {
            if (maxStock < 0) {
                throw new BadRequest("maxStock cannot be negative.");
            }
            products = productRepository.findByStockQuantityLessThanEqualOrderByStockQuantityAsc(maxStock);
        } else {
            products = productRepository.findAllByOrderByStockQuantityAsc();
        }
        return productMapper.toResponseList(products);
    }

    @Transactional
    public ProductResponse updateStock(Long productId, UpdateStockRequest request) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFound("Product not found with ID: " + productId));

        product.setStockQuantity(request.stockQuantity());
        return productMapper.toResponse(productRepository.save(product));
    }
}
