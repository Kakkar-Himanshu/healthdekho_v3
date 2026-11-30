package com.healthdekho.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {
    }

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {
    }

    public record CustomerView(String customerName, String username, LocalDate dateOfBirth, String contactInformation,
                               int age) {
    }

    public record ProductView(String productCode, String policyName, String policyType, int policyTerm,
                              BigDecimal sumInsured, String premiumFrequency, BigDecimal premiumAmount,
                              int minimumEntryAge, int maximumEntryAge) {
    }

    public record PolicyView(String policyIdentifier, String policyName, String policyType, int policyTerm,
                             LocalDate policyStartDate, LocalDate policyMaturityDate, String premiumFrequency,
                             BigDecimal premiumAmount, BigDecimal sumInsured, String policyStatus,
                             BigDecimal totalPremiumPayable) {
    }

    public record RecommendationRequest(LocalDate dateOfBirth, @Size(max = 1000) String insuranceGoalsAndPreferences,
                                        @Min(1) Integer preferredPolicyTerm, @Size(max = 100) String insuranceType) {
    }

    public record RecommendationView(String productCode, String policyName, String policyType, int policyTerm,
                                     BigDecimal sumInsured, String premiumFrequency, BigDecimal premiumAmount,
                                     String recommendationReason, String suitability, Instant generatedAt) {
    }

    public record RegisterPolicyRequest(@NotBlank String productCode, @NotNull LocalDate policyStartDate) {
    }

    public record InstallmentView(Long id, String policyIdentifier, int installmentNumber, LocalDate dueDate,
                                  BigDecimal premiumAmount, String paymentStatus, LocalDate paidDate) {
    }

    public record RegistrationResult(String message, String policyIdentifier, PolicyView policy,
                                     List<InstallmentView> installmentSchedule) {
    }

    public record Message(String message) {
    }
}
