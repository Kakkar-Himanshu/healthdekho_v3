package com.healthdekho.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "customer_policies", uniqueConstraints = @UniqueConstraint(columnNames = {"customer_id", "product_id"}))
public class CustomerPolicy {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "policy_id")
    private Long id;
    @Column(name = "policy_number", nullable = false, unique = true, length = 40)
    private String policyIdentifier;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id", nullable = false)
    private InsuranceProduct product;
    @Column(name = "policy_term_years", nullable = false)
    private int policyTerm;
    @Column(name = "premium_frequency", nullable = false)
    private String premiumFrequency;
    @Column(name = "policy_start_date", nullable = false)
    private LocalDate policyStartDate;
    @Column(name = "policy_maturity_date", nullable = false)
    private LocalDate policyMaturityDate;
    @Column(name = "premium_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal premiumAmount;
    @Column(name = "sum_insured", nullable = false, precision = 15, scale = 2)
    private BigDecimal sumInsured;
    @Column(name = "total_premium_payable", nullable = false, precision = 15, scale = 2)
    private BigDecimal totalPremiumPayable;
    @Column(name = "policy_status", nullable = false)
    private String policyStatus = "ACTIVE";

    protected CustomerPolicy() {
    }

    public CustomerPolicy(String policyIdentifier, Customer customer, InsuranceProduct product, LocalDate start, LocalDate maturity, BigDecimal total) {
        this.policyIdentifier = policyIdentifier;
        this.customer = customer;
        this.product = product;
        this.policyStartDate = start;
        this.policyMaturityDate = maturity;
        this.totalPremiumPayable = total;
        this.policyTerm = product.getPolicyTerm();
        this.premiumFrequency = product.getPremiumFrequency();
        this.premiumAmount = product.getPremiumAmount();
        this.sumInsured = product.getSumInsured();
    }

    public Long getId() {
        return id;
    }

    public String getPolicyIdentifier() {
        return policyIdentifier;
    }

    public Customer getCustomer() {
        return customer;
    }

    public InsuranceProduct getProduct() {
        return product;
    }

    public LocalDate getPolicyStartDate() {
        return policyStartDate;
    }

    public LocalDate getPolicyMaturityDate() {
        return policyMaturityDate;
    }

    public BigDecimal getTotalPremiumPayable() {
        return totalPremiumPayable;
    }

    public int getPolicyTerm() { return policyTerm; }
    public String getPremiumFrequency() { return premiumFrequency; }
    public BigDecimal getPremiumAmount() { return premiumAmount; }
    public BigDecimal getSumInsured() { return sumInsured; }

    public String getPolicyStatus() {
        return policyStatus;
    }
}
