package com.craftingtable.store.service;

import com.craftingtable.store.dto.OrderResponse;
import com.craftingtable.store.entity.Order;
import com.craftingtable.store.entity.User;
import com.craftingtable.store.entity.OrderStatus;
import com.craftingtable.store.exception.BadRequest;
import com.craftingtable.store.exception.ResourceNotFound;
import com.craftingtable.store.mapper.OrderMapper;
import com.craftingtable.store.repository.OrderRepository;
import com.craftingtable.store.repository.UserRepository;
import com.craftingtable.store.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    public OrderService(
            OrderRepository orderRepository,
            UserRepository userRepository,
            OrderMapper orderMapper
    ) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getUserOrders(AuthenticatedUser currentUser) {
        User user = getCurrentUserEntity(currentUser);
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return orderMapper.toResponseList(orders);
    }

    @Transactional(readOnly = true)
    public OrderResponse getUserOrderById(AuthenticatedUser currentUser, Long orderId) {
        User user = getCurrentUserEntity(currentUser);
        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() -> new ResourceNotFound("Order not found with ID: " + orderId));
        return orderMapper.toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrdersForAdmin(OrderStatus status) {
        List<Order> orders = status != null
                ? orderRepository.findByStatusOrderByCreatedAtDesc(status)
                : orderRepository.findAllByOrderByCreatedAtDesc();
        return orderMapper.toResponseList(orders);
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus status) {
        if (status == null) {
            throw new BadRequest("Order status is required.");
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFound("Order not found with ID: " + orderId));
        order.setStatus(status);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private User getCurrentUserEntity(AuthenticatedUser currentUser) {
        if (currentUser == null || currentUser.uid() == null || currentUser.uid().isBlank()) {
            throw new BadRequest("Authenticated user information is missing.");
        }
        return userRepository.findByFirebaseUid(currentUser.uid())
                .orElseThrow(() -> new ResourceNotFound("User profile not found."));
    }
}
