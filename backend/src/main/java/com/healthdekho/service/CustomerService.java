package com.healthdekho.service;

import com.healthdekho.dto.ApiDtos.*;
import com.healthdekho.model.Customer;
import com.healthdekho.repository.CustomerRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class CustomerService {
    private final CustomerRepository customers;

    public CustomerService(CustomerRepository customers) {
        this.customers = customers;
    }

    public Customer current(Authentication authentication) {
        return customers.findByEmailIgnoreCase(authentication.getName()).orElseThrow(() -> new IllegalStateException("Signed-in customer no longer exists"));
    }

    public CustomerView view(Customer customer) {
        return new CustomerView(customer.getCustomerName(), customer.getUsername(), customer.getDateOfBirth(), customer.getContactInformation(), java.time.Period.between(customer.getDateOfBirth(), LocalDate.now()).getYears());
    }
}
