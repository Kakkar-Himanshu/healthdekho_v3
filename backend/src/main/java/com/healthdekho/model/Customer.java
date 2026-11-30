package com.healthdekho.model;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "customers")
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "customer_id")
    private Long id;
    @Column(name = "customer_name", nullable = false, length = 100)
    private String customerName;
    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;
    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;
    @Column(name = "phone_number", nullable = false, length = 15)
    private String contactInformation;
    @Column(name = "address", length = 250)
    private String address;

    protected Customer() {}

    public Customer(String customerName, LocalDate dateOfBirth, String email, String contactInformation, String address) {
        this.customerName = customerName;
        this.dateOfBirth = dateOfBirth;
        this.email = email;
        this.contactInformation = contactInformation;
        this.address = address;
    }

    public Long getId() { return id; }
    public String getUsername() { return email; }
    public String getCustomerName() { return customerName; }
    public String getContactInformation() { return contactInformation; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public String getEmail() { return email; }
    public String getAddress() { return address; }
}
