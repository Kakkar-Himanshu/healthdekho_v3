package com.healthdekho.service;

import com.healthdekho.dto.ApiDtos.*;
import com.healthdekho.model.*;
import com.healthdekho.repository.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PolicyService {
    private final InsuranceProductRepository products;
    private final CustomerPolicyRepository policies;
    private final PremiumInstallmentRepository installments;

    public PolicyService(InsuranceProductRepository products, CustomerPolicyRepository policies, PremiumInstallmentRepository installments) {
        this.products = products;
        this.policies = policies;
        this.installments = installments;
    }

    public List<ProductView> available(Customer customer) {
        var registered = policies.findByCustomerIdOrderByPolicyStartDateDesc(customer.getId()).stream().map(p -> p.getProduct().getId()).collect(Collectors.toSet());
        return products.findByActiveTrue().stream().filter(p -> !registered.contains(p.getId())).map(PolicyService::productView).toList();
    }

    public List<PolicyView> dashboard(Customer customer) {
        return policies.findByCustomerIdOrderByPolicyStartDateDesc(customer.getId()).stream().map(PolicyService::policyView).toList();
    }

    public List<PolicyView> search(Customer customer, String query) {
        String q = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return policies.findByCustomerIdOrderByPolicyStartDateDesc(customer.getId()).stream().filter(p -> q.isBlank() || p.getPolicyIdentifier().toLowerCase(Locale.ROOT).contains(q) || p.getProduct().getPolicyName().toLowerCase(Locale.ROOT).contains(q) || p.getProduct().getPolicyType().toLowerCase(Locale.ROOT).contains(q) || p.getPolicyStatus().toLowerCase(Locale.ROOT).contains(q)).map(PolicyService::policyView).toList();
    }

    @Transactional
    public RegistrationResult register(Customer customer, RegisterPolicyRequest request) {
        var product = products.findByProductCode(request.productCode()).filter(InsuranceProduct::isActive).orElseThrow(() -> new IllegalArgumentException("The selected insurance product is not active or does not exist"));
        if (policies.existsByCustomerIdAndProductId(customer.getId(), product.getId()))
            throw new IllegalArgumentException("You already have a policy for this insurance product");
        var start = request.policyStartDate();
        if (start.isBefore(LocalDate.now()))
            throw new IllegalArgumentException("Policy Start Date cannot be in the past");
        if (customer.getDateOfBirth().isAfter(LocalDate.now()))
            throw new IllegalArgumentException("Date of Birth cannot be in the future");
        int age = java.time.Period.between(customer.getDateOfBirth(), start).getYears();
        if (age < product.getMinimumEntryAge() || age > product.getMaximumEntryAge())
            throw new IllegalArgumentException("Customer age is outside this product's entry age range (" + product.getMinimumEntryAge() + "–" + product.getMaximumEntryAge() + ")");
        if (product.getPolicyTerm() <= 0 || product.getPremiumAmount().signum() <= 0 || product.getSumInsured().signum() <= 0)
            throw new IllegalStateException("Product financial and term values must be positive");
        int perYear = installmentsPerYear(product.getPremiumFrequency());
        int count = Math.multiplyExact(product.getPolicyTerm(), perYear);
        var maturity = start.plusYears(product.getPolicyTerm());
        if (!maturity.isAfter(start))
            throw new IllegalArgumentException("Policy Maturity Date must be after Policy Start Date");
        var total = product.getPremiumAmount().multiply(BigDecimal.valueOf(count));
        var policy = new CustomerPolicy("HDK-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase(Locale.ROOT), customer, product, start, maturity, total);
        try {
            policies.saveAndFlush(policy);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalArgumentException("A policy for this product is already registered", ex);
        }
        var schedule = new ArrayList<PremiumInstallment>();
        int months = 12 / perYear;
        for (int i = 0; i < count; i++)
            schedule.add(new PremiumInstallment(policy, i + 1, start.plusMonths((long) i * months), product.getPremiumAmount()));
        installments.saveAll(schedule);
        return new RegistrationResult("Policy registered successfully", policy.getPolicyIdentifier(), policyView(policy), schedule.stream().map(p -> installmentView(p)).toList());
    }

    @Transactional(readOnly = true)
    public List<InstallmentView> paymentHistory(Customer customer) {
        return installments.findByCustomerPolicyCustomerIdOrderByDueDateAsc(customer.getId()).stream().map(PolicyService::installmentView).toList();
    }

    @Transactional
    public InstallmentView markPaid(Customer customer, Long id) {
        var installment = installments.findByIdAndCustomerPolicyCustomerId(id, customer.getId()).orElseThrow(() -> new NoSuchElementException("Premium installment not found"));
        if ("PAID".equals(installment.getPaymentStatus()))
            throw new IllegalArgumentException("This installment has already been paid");
        installment.markPaid(LocalDate.now());
        return installmentView(installment);
    }

    private static int installmentsPerYear(String frequency) {
        return switch (frequency.toUpperCase(Locale.ROOT)) {
            case "MONTHLY" -> 12;
            case "QUARTERLY" -> 4;
            case "HALF_YEARLY", "HALF-YEARLY", "HALF YEARLY" -> 2;
            case "YEARLY" -> 1;
            default -> throw new IllegalStateException("Unsupported Premium Frequency: " + frequency);
        };
    }

    public static ProductView productView(InsuranceProduct p) {
        return new ProductView(p.getProductCode(), p.getPolicyName(), p.getPolicyType(), p.getPolicyTerm(), p.getSumInsured(), p.getPremiumFrequency(), p.getPremiumAmount(), p.getMinimumEntryAge(), p.getMaximumEntryAge());
    }

    public static PolicyView policyView(CustomerPolicy p) {
        var product = p.getProduct();
        return new PolicyView(p.getPolicyIdentifier(), product.getPolicyName(), product.getPolicyType(), p.getPolicyTerm(), p.getPolicyStartDate(), p.getPolicyMaturityDate(), p.getPremiumFrequency(), p.getPremiumAmount(), p.getSumInsured(), p.getPolicyStatus(), p.getTotalPremiumPayable());
    }

    private static InstallmentView installmentView(PremiumInstallment p) {
        return new InstallmentView(p.getId(), p.getCustomerPolicy().getPolicyIdentifier(), p.getInstallmentNumber(), p.getDueDate(), p.getPremiumAmount(), p.getPaymentStatus(), p.getPaidDate());
    }
}
