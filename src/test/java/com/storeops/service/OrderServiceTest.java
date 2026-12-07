
package com.storeops.service;

import com.storeops.dto.CreateOrderRequest;
import com.storeops.dto.OrderItemRequest;
import com.storeops.dto.OrderResponse;
import com.storeops.dto.UpdateOrderStatusRequest;
import com.storeops.enums.OrderStatus;

import com.storeops.entity.Customer;
import com.storeops.entity.Store;
import com.storeops.entity.Product;
import com.storeops.entity.Inventory;
import com.storeops.entity.CustomerOrder;


import com.storeops.repository.CustomerRepository;
import com.storeops.repository.StoreRepository;
import com.storeops.repository.ProductRepository;
import com.storeops.repository.CustomerOrderRepository;
import com.storeops.repository.InventoryRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.ArgumentCaptor;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import com.storeops.entity.OrderItem;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private StoreRepository storeRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CustomerOrderRepository customerOrderRepository;

    @Mock
    private InventoryRepository inventoryRepository;

    @InjectMocks
    private OrderService orderService;


    // Test 1: Reject order when stock is insufficient
    @Test
    void createOrder_shouldRejectWhenStockIsInsufficient() {

        Customer customer = mock(Customer.class);
        Store store = mock(Store.class);
        Product product = mock(Product.class);

        Inventory inventory = new Inventory();
        inventory.setStockQuantity(3);

        when(customerRepository.findById(2L))
                .thenReturn(Optional.of(customer));

        when(storeRepository.findById(1L))
                .thenReturn(Optional.of(store));

        when(store.getId()).thenReturn(1L);

        when(productRepository.findById(2L))
                .thenReturn(Optional.of(product));

        when(product.getId()).thenReturn(2L);
        when(product.getName()).thenReturn("Wireless Mouse");

        when(inventoryRepository.findByStoreIdAndProductId(1L, 2L))
                .thenReturn(Optional.of(inventory));

        OrderItemRequest itemRequest = new OrderItemRequest();
        itemRequest.setProductId(2L);
        itemRequest.setQuantity(5);

        CreateOrderRequest request = new CreateOrderRequest();
        request.setCustomerId(2L);
        request.setStoreId(1L);
        request.setItems(List.of(itemRequest));

        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> orderService.createOrder(request)
        );

        assertEquals(
                "Insufficient stock for product: Wireless Mouse",
                exception.getMessage()
        );

        verify(inventoryRepository, never()).save(any(Inventory.class));

        verify(customerOrderRepository, never()).save(any(CustomerOrder.class));
    }


    // Test 2: Create order successfully and deduct inventory stock
    @Test
    void createOrder_shouldCreateOrderAndDeductStock() {

        Customer customer = mock(Customer.class);
        Store store = mock(Store.class);
        Product product = mock(Product.class);

        Inventory inventory = new Inventory();
        inventory.setStockQuantity(30);

        when(customerRepository.findById(2L))
                .thenReturn(Optional.of(customer));

        when(customer.getId()).thenReturn(2L);
        when(customer.getName()).thenReturn("Aarav Sharma");

        when(storeRepository.findById(1L))
                .thenReturn(Optional.of(store));

        when(store.getId()).thenReturn(1L);

        when(productRepository.findById(2L))
                .thenReturn(Optional.of(product));

        when(product.getId()).thenReturn(2L);
        when(product.getName()).thenReturn("Wireless Mouse");
        when(product.getPrice()).thenReturn(new BigDecimal("599.00"));

        when(inventoryRepository.findByStoreIdAndProductId(1L, 2L))
                .thenReturn(Optional.of(inventory));

        when(customerOrderRepository.save(any(CustomerOrder.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        OrderItemRequest itemRequest = new OrderItemRequest();
        itemRequest.setProductId(2L);
        itemRequest.setQuantity(2);

        CreateOrderRequest request = new CreateOrderRequest();
        request.setCustomerId(2L);
        request.setStoreId(1L);
        request.setItems(List.of(itemRequest));

        OrderResponse response = orderService.createOrder(request);

        // Verify order response
        assertNotNull(response);
        assertEquals("Aarav Sharma", response.getCustomerName());
        assertEquals("PENDING", response.getStatus().name());

        assertEquals(
                0,
                response.getTotalAmount().compareTo(new BigDecimal("1198.00"))
        );

        // Verify inventory stock deduction
        ArgumentCaptor<Inventory> inventoryCaptor =
                ArgumentCaptor.forClass(Inventory.class);

        verify(inventoryRepository).save(inventoryCaptor.capture());

        assertEquals(
                28,
                inventoryCaptor.getValue().getStockQuantity()
        );

        // Verify that order was saved
        verify(customerOrderRepository).save(any(CustomerOrder.class));
    }

@Test
void updateOrderStatus_shouldRejectInvalidTransition() {

    CustomerOrder order = mock(CustomerOrder.class);

    when(customerOrderRepository.findById(1L))
            .thenReturn(Optional.of(order));

    when(order.getStatus())
            .thenReturn(OrderStatus.PENDING);

    UpdateOrderStatusRequest request =
            new UpdateOrderStatusRequest();

    request.setStatus(OrderStatus.COMPLETED);

    IllegalArgumentException exception = assertThrows(
            IllegalArgumentException.class,
            () -> orderService.updateOrderStatus(1L, request)
    );

    assertEquals(
            "Cannot change order status from PENDING to COMPLETED",
            exception.getMessage()
    );

    verify(customerOrderRepository, never())
            .save(any(CustomerOrder.class));

    verify(inventoryRepository, never())
            .save(any(Inventory.class));
}

@Test
void updateOrderStatus_shouldRestoreStockWhenOrderIsCancelled() {

    Customer customer = mock(Customer.class);
    Store store = mock(Store.class);
    Product product = mock(Product.class);
    OrderItem item = mock(OrderItem.class);
    CustomerOrder order = mock(CustomerOrder.class);

    Inventory inventory = new Inventory();
    inventory.setStockQuantity(28);

    when(customerOrderRepository.findById(2L))
            .thenReturn(Optional.of(order));

    // Existing status is CONFIRMED; response status becomes CANCELLED
    when(order.getStatus())
            .thenReturn(OrderStatus.CONFIRMED, OrderStatus.CANCELLED);

    when(order.getId()).thenReturn(2L);
    when(order.getCustomer()).thenReturn(customer);
    when(order.getStore()).thenReturn(store);
    when(order.getItems()).thenReturn(List.of(item));
    when(order.getOrderDate()).thenReturn(LocalDateTime.now());
    when(order.getTotalAmount()).thenReturn(new BigDecimal("1198.00"));

    when(customer.getId()).thenReturn(2L);
    when(customer.getName()).thenReturn("Aarav Sharma");

    when(store.getId()).thenReturn(1L);

    when(product.getId()).thenReturn(2L);
    when(product.getName()).thenReturn("Wireless Mouse");

    when(item.getProduct()).thenReturn(product);
    when(item.getQuantity()).thenReturn(2);
    when(item.getUnitPrice()).thenReturn(new BigDecimal("599.00"));
    when(item.getSubtotal()).thenReturn(new BigDecimal("1198.00"));

    when(inventoryRepository.findByStoreIdAndProductId(1L, 2L))
            .thenReturn(Optional.of(inventory));

    when(customerOrderRepository.save(any(CustomerOrder.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

    UpdateOrderStatusRequest request = new UpdateOrderStatusRequest();
    request.setStatus(OrderStatus.CANCELLED);

    OrderResponse response =
            orderService.updateOrderStatus(2L, request);

    // Verify cancelled status
    assertEquals(OrderStatus.CANCELLED, response.getStatus());

    // Verify stock restoration
    ArgumentCaptor<Inventory> inventoryCaptor =
            ArgumentCaptor.forClass(Inventory.class);

    verify(inventoryRepository).save(inventoryCaptor.capture());

    assertEquals(30, inventoryCaptor.getValue().getStockQuantity());

    // Verify order was saved
    verify(customerOrderRepository).save(order);
}


}
