package com.craftingtable.store.controller;

import com.craftingtable.store.dto.CreateOrderRequest;
import com.craftingtable.store.dto.OrderResponse;
import com.craftingtable.store.security.AuthenticatedUser;
import com.craftingtable.store.service.CheckoutService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/checkout")
public class CheckoutController {

    private final CheckoutService checkoutService;

    public CheckoutController(CheckoutService checkoutService) {
        this.checkoutService = checkoutService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> placeOrder(
            @AuthenticationPrincipal AuthenticatedUser currentUser,
            @Valid @RequestBody CreateOrderRequest request
    ) {
        OrderResponse order = checkoutService.placeOrder(currentUser, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }
}
