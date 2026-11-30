package com.healthdekho.model;

import jakarta.persistence.*;

@Entity
@Table(name = "customer_credentials")
public class CustomerCredential {
    @Id
    @Column(name = "customer_id")
    private Long customerId;
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId
    @JoinColumn(name = "customer_id")
    private Customer customer;
    @Column(nullable = false, unique = true, length = 150)
    private String username;
    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    protected CustomerCredential() {}

    public CustomerCredential(Customer customer, String username, String passwordHash) {
        this.customer = customer;
        this.username = username;
        this.passwordHash = passwordHash;
    }

    public Long getCustomerId() { return customerId; }
    public Customer getCustomer() { return customer; }
    public String getUsername() { return username; }
    public String getPasswordHash() { return passwordHash; }
}
