package com.codecafe.ecommerce.persistence.dao;

import org.springframework.data.jpa.repository.JpaRepository;

import com.codecafe.ecommerce.persistence.entity.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

}
