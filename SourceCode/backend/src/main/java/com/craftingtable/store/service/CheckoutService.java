package com.craftingtable.store.service;

import com.craftingtable.store.dto.CreateOrderRequest;
import com.craftingtable.store.dto.OrderResponse;
import com.craftingtable.store.entity.Order;
import com.craftingtable.store.entity.OrderItem;
import com.craftingtable.store.entity.Product;
import com.craftingtable.store.entity.User;
import com.craftingtable.store.entity.OrderStatus;
import com.craftingtable.store.exception.BadRequest;
import com.craftingtable.store.exception.InsufficientStock;
import com.craftingtable.store.exception.ResourceNotFound;
import com.craftingtable.store.mapper.OrderMapper;
import com.craftingtable.store.repository.OrderRepository;
import com.craftingtable.store.repository.ProductRepository;
import com.craftingtable.store.repository.UserRepository;
import com.craftingtable.store.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;

@Service
public class CheckoutService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderMapper orderMapper;

    public CheckoutService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            OrderMapper orderMapper
    ) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderMapper = orderMapper;
    }

    @Transactional
    public OrderResponse placeOrder(AuthenticatedUser currentUser, CreateOrderRequest request) {
        if (currentUser == null || currentUser.uid() == null || currentUser.uid().isBlank()) {
            throw new BadRequest("Authenticated user information is missing.");
        }

        User user = userRepository.findByFirebaseUid(currentUser.uid())
                .orElseThrow(() -> new ResourceNotFound("User profile not found. Please sync your account before checkout."));

        Map<Long, Integer> mergedItems = new TreeMap<>();
        for (CreateOrderRequest.OrderLineRequest line : request.items()) {
            mergedItems.merge(line.productId(), line.quantity(), Integer::sum);
        }

        Order order = new Order();
        order.setUser(user);
        order.setOrderCode(generateUniqueOrderCode());
        order.setStatus(OrderStatus.CONFIRMED);
        order.setShippingAddress(request.shippingAddress().trim());
        order.setPaymentReference(generatePaymentReference());

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entry : mergedItems.entrySet()) {
            Long productId = entry.getKey();
            int requestedQty = entry.getValue();

            Product product = productRepository.findByIdForUpdate(productId)
                    .orElseThrow(() -> new ResourceNotFound("Product not found with ID: " + productId));

            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new BadRequest("Product '" + product.getTitle() + "' is no longer available.");
            }

            if (product.getStockQuantity() < requestedQty) {
                throw new InsufficientStock(product.getTitle(), requestedQty, product.getStockQuantity());
            }

            product.setStockQuantity(product.getStockQuantity() - requestedQty);

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductTitle(product.getTitle());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(requestedQty);
            order.addItem(item);

            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(requestedQty));
            totalAmount = totalAmount.add(lineTotal);
        }

        order.setTotalAmount(totalAmount);
        Order savedOrder = orderRepository.save(order);
        return orderMapper.toResponse(savedOrder);
    }

    private String generateUniqueOrderCode() {
        String code;
        do {
            code = "CT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        } while (orderRepository.existsByOrderCode(code));
        return code;
    }

    private String generatePaymentReference() {
        return "SIM-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase(Locale.ROOT);
    }
}
