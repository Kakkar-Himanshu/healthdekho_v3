package com.healthdekho.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "premium_installments", uniqueConstraints = @UniqueConstraint(columnNames = {"policy_id", "installment_number"}))
public class PremiumInstallment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "installment_id")
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "policy_id", nullable = false)
    private CustomerPolicy customerPolicy;
    @Column(name = "installment_number", nullable = false)
    private int installmentNumber;
    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;
    @Column(name = "grace_period_end_date", nullable = false)
    private LocalDate gracePeriodEndDate;
    @Column(name = "premium_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal premiumAmount;
    @Column(name = "penalty_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal penaltyAmount = BigDecimal.ZERO;
    @Column(name = "amount_paid", nullable = false, precision = 15, scale = 2)
    private BigDecimal amountPaid = BigDecimal.ZERO;
    @Column(name = "payment_status", nullable = false)
    private String paymentStatus = "PENDING";
    @Transient
    private LocalDate paidDate;

    protected PremiumInstallment() {}

    public PremiumInstallment(CustomerPolicy policy, int number, LocalDate due, BigDecimal amount) {
        customerPolicy = policy;
        installmentNumber = number;
        dueDate = due;
        gracePeriodEndDate = due.plusMonths(1);
        premiumAmount = amount;
    }

    public Long getId() { return id; }
    public CustomerPolicy getCustomerPolicy() { return customerPolicy; }
    public int getInstallmentNumber() { return installmentNumber; }
    public LocalDate getDueDate() { return dueDate; }
    public BigDecimal getPremiumAmount() { return premiumAmount; }
    public String getPaymentStatus() { return paymentStatus; }
    public LocalDate getPaidDate() { return paidDate; }

    public void markPaid(LocalDate date) {
        paymentStatus = "PAID";
        amountPaid = premiumAmount.add(penaltyAmount);
        paidDate = date;
    }
}
