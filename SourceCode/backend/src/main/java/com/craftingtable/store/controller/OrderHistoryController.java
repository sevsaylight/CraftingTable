package com.craftingtable.store.controller;

import com.craftingtable.store.dto.OrderResponse;
import com.craftingtable.store.security.AuthenticatedUser;
import com.craftingtable.store.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderHistoryController {

    private final OrderService orderService;

    public OrderHistoryController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            @AuthenticationPrincipal AuthenticatedUser currentUser
    ) {
        return ResponseEntity.ok(orderService.getUserOrders(currentUser));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getMyOrderById(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @PathVariable Long orderId
    ) {
        return ResponseEntity.ok(orderService.getUserOrderById(currentUser, orderId));
    }
}
