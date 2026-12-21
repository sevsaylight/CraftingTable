package com.craftingtable.store.dto;

import com.craftingtable.store.entity.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        String orderCode,
        Long userId,
        String customerName,
        String customerEmail,
        BigDecimal totalAmount,
        OrderStatus status,
        String shippingAddress,
        String paymentReference,
        LocalDateTime createdAt,
        List<OrderItemResponse> items
) {}
