package com.craftingtable.store.controller;

import com.craftingtable.store.dto.ProductResponse;
import com.craftingtable.store.service.CatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> listProducts(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String categorySlug,
            @RequestParam(name = "q", required = false) String query,//burayı (required =false)yapınca arama kutusunda filtreleme yapmıyor.
            @RequestParam(defaultValue = "newest") String sort
    ) {
        return ResponseEntity.ok(catalogService.getActiveProducts(categoryId, categorySlug, query, sort));
    }

    @GetMapping("/{productId}")
    public ResponseEntity<ProductResponse> getProductDetail(@PathVariable Long productId) {
        return ResponseEntity.ok(catalogService.getActiveProductById(productId));
    }
}

