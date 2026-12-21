package com.craftingtable.store.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateProductRequest(
        @NotNull(message = "Category ID is required.")
        Long categoryId,

        @NotBlank(message = "SKU is required.")
        @Size(max = 40, message = "SKU cannot exceed 40 characters.")
        String sku,

        @NotBlank(message = "Product title is required.")
        @Size(max = 150, message = "Product title cannot exceed 150 characters.")
        String title,

        @NotBlank(message = "Author or creator is required.")
        @Size(max = 120, message = "Author or creator cannot exceed 120 characters.")
        String authorOrCreator,

        @NotBlank(message = "Description is required.")
        @Size(max = 3000, message = "Description cannot exceed 3000 characters.")
        String description,

        @NotNull(message = "Price is required.")
        @DecimalMin(value = "0.00", inclusive = true, message = "Price cannot be negative.")
        @Digits(integer = 8, fraction = 2, message = "Price must have at most 8 integer digits and 2 decimals.")
        BigDecimal price,

        @NotNull(message = "Stock quantity is required.")
        @Min(value = 0, message = "Stock quantity cannot be negative.")
        Integer stockQuantity,

        @Size(max = 500, message = "Image URL cannot exceed 500 characters.")
        String imageUrl,

        Boolean active
) {}
