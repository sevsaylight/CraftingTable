package com.craftingtable.store.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record   CreateOrderRequest(
        @NotBlank(message = "Shipping address is required.")
        @Size(min = 10, max = 500, message = "Shipping address must be between 10 and 500 characters.")
        String shippingAddress,

        @NotEmpty(message = "Order must contain at least one item.")
        List<@Valid OrderLineRequest> items
) {
    public record OrderLineRequest(
            @NotNull(message = "Product ID is required.")
            Long productId,

            @NotNull(message = "Quantity is required.")
            @Min(value = 1, message = "Quantity must be at least 1.")
            @Max(value = 99, message = "Quantity cannot exceed 99 per item.")
            Integer quantity
    ) {}
}
