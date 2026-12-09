package com.codecafe.ecommerce.service;

import com.codecafe.ecommerce.dto.Purchase;
import com.codecafe.ecommerce.dto.PurchaseResponse;

public interface CheckoutService {

    PurchaseResponse placeOrder(Purchase purchase);

}
