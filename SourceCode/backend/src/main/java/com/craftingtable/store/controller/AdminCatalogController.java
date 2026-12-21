package com.craftingtable.store.controller;

import com.craftingtable.store.dto.CreateProductRequest;
import com.craftingtable.store.dto.ProductResponse;
import com.craftingtable.store.service.CatalogService;
import com.craftingtable.store.service.MediaStorageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin/catalog")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCatalogController {

    private final CatalogService catalogService;
    private final MediaStorageService mediaStorageService;

    public AdminCatalogController(CatalogService catalogService, MediaStorageService mediaStorageService) {
        this.catalogService = catalogService;
        this.mediaStorageService = mediaStorageService;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        return ResponseEntity.ok(catalogService.getAllProductsForAdmin());
    }

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(@Valid @RequestBody CreateProductRequest request) {
        ProductResponse created = catalogService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{productId}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long productId,
            @Valid @RequestBody CreateProductRequest request
    ) {
        return ResponseEntity.ok(catalogService.updateProduct(productId, request));
    }

    @PatchMapping("/{productId}/status")
    public ResponseEntity<ProductResponse> updateActiveStatus(
            @PathVariable Long productId,
            @RequestParam boolean active
    ) {
        return ResponseEntity.ok(catalogService.setProductActive(productId, active));
    }

    @PostMapping(value = "/{productId}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductResponse> uploadProductImage(
            @PathVariable Long productId,
            @RequestParam("file") MultipartFile file
    ) {
        String imageUrl = mediaStorageService.storeProductImage(file);
        return ResponseEntity.ok(catalogService.updateProductImage(productId, imageUrl));
    }
}
