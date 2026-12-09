package com.codecafe.ecommerce.service;

import java.util.Set;
import java.util.UUID;

import javax.transaction.Transactional;

import org.springframework.stereotype.Service;

import com.codecafe.ecommerce.dto.Purchase;
import com.codecafe.ecommerce.dto.PurchaseResponse;
import com.codecafe.ecommerce.persistence.dao.CustomerRepository;
import com.codecafe.ecommerce.persistence.entity.Customer;
import com.codecafe.ecommerce.persistence.entity.Order;
import com.codecafe.ecommerce.persistence.entity.OrderItem;

@Service
public class CheckoutServiceImpl implements CheckoutService {

    private final CustomerRepository customerRepository;

    public CheckoutServiceImpl(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @Override
    @Transactional
    public PurchaseResponse placeOrder(Purchase purchase) {
        Order order = purchase.getOrder();

        String orderTrackingNumber = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        order.setOrderTrackingNumber(orderTrackingNumber);
        order.setStatus("CONFIRMED");

        Set<OrderItem> orderItems = purchase.getOrderItems();
        if (orderItems != null) {
            orderItems.forEach(order::add);
        }

        order.setShippingAddress(purchase.getShippingAddress());
        order.setBillingAddress(purchase.getBillingAddress());

        Customer customer = purchase.getCustomer();
        customer.add(order);

        customerRepository.save(customer);

        return new PurchaseResponse(orderTrackingNumber);
    }

}
