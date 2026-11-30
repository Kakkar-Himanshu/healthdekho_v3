package com.healthdekho.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "policy_recommendations")
public class PolicyRecommendation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) @Column(name = "recommendation_id")
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY) @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;
    @ManyToOne(optional = false, fetch = FetchType.EAGER) @JoinColumn(name = "product_id", nullable = false)
    private InsuranceProduct product;
    @Column(name = "customer_goal", length = 500)
    private String customerGoal;
    @Column(name = "customer_age", nullable = false)
    private int customerAge;
    @Column(name = "recommendation_reason", nullable = false, columnDefinition = "text")
    private String recommendationReason;
    @Column(name = "suitability_description", columnDefinition = "text")
    private String suitability;
    @Column(name = "ai_model", length = 100)
    private String aiModel;
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime generatedAt;

    protected PolicyRecommendation() {}

    public PolicyRecommendation(Customer customer, InsuranceProduct product, String goal, int age, String reason, String suitability) {
        this.customer = customer;
        this.product = product;
        this.customerGoal = goal == null || goal.length() <= 500 ? goal : goal.substring(0, 500);
        this.customerAge = Math.max(0, age);
        this.recommendationReason = reason;
        this.suitability = suitability;
        this.aiModel = "Spring AI";
    }

    public Long getId() { return id; }
    public Customer getCustomer() { return customer; }
    public InsuranceProduct getProduct() { return product; }
    public String getRecommendationReason() { return recommendationReason; }
    public String getSuitability() { return suitability; }
    public LocalDateTime getGeneratedAt() { return generatedAt; }
}
