
package com.storeops.service;

import com.storeops.dto.CreateOrderRequest;
import com.storeops.dto.OrderItemRequest;
import com.storeops.dto.OrderItemResponse;
import com.storeops.dto.OrderResponse;

import com.storeops.entity.Customer;
import com.storeops.entity.Store;
import com.storeops.entity.Product;
import com.storeops.entity.CustomerOrder;
import com.storeops.entity.OrderItem;
import com.storeops.entity.Inventory;

import com.storeops.enums.OrderStatus;

import com.storeops.repository.CustomerRepository;
import com.storeops.repository.StoreRepository;
import com.storeops.repository.ProductRepository;
import com.storeops.repository.CustomerOrderRepository;
import com.storeops.repository.InventoryRepository;

import com.storeops.exception.ResourceNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import com.storeops.dto.UpdateOrderStatusRequest;


@Service
public class OrderService {

    private final CustomerRepository customerRepository;
    private final StoreRepository storeRepository;
    private final ProductRepository productRepository;
    private final CustomerOrderRepository customerOrderRepository;
    private final InventoryRepository inventoryRepository;

    public OrderService(
            CustomerRepository customerRepository,
            StoreRepository storeRepository,
            ProductRepository productRepository,
            CustomerOrderRepository customerOrderRepository,
            InventoryRepository inventoryRepository) {

        this.customerRepository = customerRepository;
        this.storeRepository = storeRepository;
        this.productRepository = productRepository;
        this.customerOrderRepository = customerOrderRepository;
        this.inventoryRepository = inventoryRepository;
    }

    // Create Order
    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Customer not found"));

        Store store = storeRepository.findById(request.getStoreId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Store not found"));

        CustomerOrder order = new CustomerOrder();

        order.setCustomer(customer);
        order.setStore(store);
        order.setOrderDate(LocalDateTime.now());
        order.setStatus(OrderStatus.PENDING);

        BigDecimal totalAmount = BigDecimal.ZERO;

        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderItemRequest itemRequest : request.getItems()) {

            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Product not found"));

            Inventory inventory = inventoryRepository
                    .findByStoreIdAndProductId(
                            store.getId(),
                            product.getId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Product inventory not found for this store"));

            if (inventory.getStockQuantity() < itemRequest.getQuantity()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for product: " + product.getName());
            }

            // Reduce stock after checking availability
            inventory.setStockQuantity(
                    inventory.getStockQuantity() - itemRequest.getQuantity()
            );

            inventoryRepository.save(inventory);

            BigDecimal unitPrice = product.getPrice();

            BigDecimal subtotal = unitPrice.multiply(
                    BigDecimal.valueOf(itemRequest.getQuantity()));

            OrderItem orderItem = new OrderItem();

            orderItem.setCustomerOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setSubtotal(subtotal);

            orderItems.add(orderItem);

            totalAmount = totalAmount.add(subtotal);
        }

        order.setItems(orderItems);
        order.setTotalAmount(totalAmount);

        CustomerOrder savedOrder = customerOrderRepository.save(order);

        return mapToResponse(savedOrder);
    }
    // Update Order Status
@Transactional
public OrderResponse updateOrderStatus(
        Long orderId,
        UpdateOrderStatusRequest request) {

    CustomerOrder order = customerOrderRepository.findById(orderId)
            .orElseThrow(() ->
                    new ResourceNotFoundException("Order not found"));

    OrderStatus currentStatus = order.getStatus();
    OrderStatus newStatus = request.getStatus();

    // Validate allowed status transitions
    boolean validTransition =
            (currentStatus == OrderStatus.PENDING &&
                    (newStatus == OrderStatus.CONFIRMED ||
                     newStatus == OrderStatus.CANCELLED))
            ||
            (currentStatus == OrderStatus.CONFIRMED &&
                    (newStatus == OrderStatus.COMPLETED ||
                     newStatus == OrderStatus.CANCELLED));

    if (!validTransition) {
        throw new IllegalArgumentException(
                "Cannot change order status from "
                        + currentStatus + " to " + newStatus);
    }

    // Restore stock when order is cancelled
    if (newStatus == OrderStatus.CANCELLED) {

        for (OrderItem item : order.getItems()) {

            Inventory inventory = inventoryRepository
                    .findByStoreIdAndProductId(
                            order.getStore().getId(),
                            item.getProduct().getId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Product inventory not found"));

            inventory.setStockQuantity(
                    inventory.getStockQuantity() + item.getQuantity());

            inventoryRepository.save(inventory);
        }
    }

    order.setStatus(newStatus);

    CustomerOrder updatedOrder = customerOrderRepository.save(order);

    return mapToResponse(updatedOrder);
}

    // Get All Orders
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {

        List<CustomerOrder> orders = customerOrderRepository.findAll();

        List<OrderResponse> responses = new ArrayList<>();

        for (CustomerOrder order : orders) {
            responses.add(mapToResponse(order));
        }

        return responses;
    }

    // Get Order By ID
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {

        CustomerOrder order = customerOrderRepository.findById(orderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Order not found"));

        return mapToResponse(order);
    }

    // Convert Order Entity to Response DTO
    private OrderResponse mapToResponse(CustomerOrder order) {

        OrderResponse response = new OrderResponse();

        response.setOrderId(order.getId());
        response.setCustomerId(order.getCustomer().getId());
        response.setCustomerName(order.getCustomer().getName());
        response.setOrderDate(order.getOrderDate());
        response.setStatus(order.getStatus());
        response.setTotalAmount(order.getTotalAmount());

        List<OrderItemResponse> itemResponses = new ArrayList<>();

        for (OrderItem item : order.getItems()) {

            OrderItemResponse itemResponse = new OrderItemResponse();

            itemResponse.setProductId(item.getProduct().getId());
            itemResponse.setProductName(item.getProduct().getName());
            itemResponse.setQuantity(item.getQuantity());
            itemResponse.setUnitPrice(item.getUnitPrice());
            itemResponse.setSubtotal(item.getSubtotal());

            itemResponses.add(itemResponse);
        }

        response.setItems(itemResponses);

        return response;
    }
}
