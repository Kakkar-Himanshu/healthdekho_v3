package com.healthdekho.controller;

import com.healthdekho.dto.ApiDtos.*;
import com.healthdekho.service.*;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class InsuranceController {
    private final CustomerService customers;
    private final PolicyService policies;
    private final RecommendationService recommendations;

    public InsuranceController(CustomerService customers, PolicyService policies, RecommendationService recommendations) {
        this.customers = customers;
        this.policies = policies;
        this.recommendations = recommendations;
    }

    @GetMapping("/dashboard")
    public List<PolicyView> dashboard(Authentication authentication) {
        return policies.dashboard(customers.current(authentication));
    }

    @GetMapping("/products/available")
    public List<ProductView> available(Authentication authentication) {
        return policies.available(customers.current(authentication));
    }

    @GetMapping("/policies/search")
    public List<PolicyView> search(@RequestParam(defaultValue = "") String query, Authentication authentication) {
        return policies.search(customers.current(authentication), query);
    }

    @PostMapping("/policies")
    public RegistrationResult register(@Valid @RequestBody RegisterPolicyRequest request, Authentication authentication) {
        return policies.register(customers.current(authentication), request);
    }

    @PostMapping("/recommendations")
    public List<RecommendationView> recommend(@Valid @RequestBody RecommendationRequest request, Authentication authentication) {
        return recommendations.generate(customers.current(authentication), request);
    }

    @GetMapping("/recommendations")
    public List<RecommendationView> recommendationHistory(Authentication authentication) {
        return recommendations.history(customers.current(authentication));
    }

    @GetMapping("/payments")
    public List<InstallmentView> payments(Authentication authentication) {
        return policies.paymentHistory(customers.current(authentication));
    }

    @PostMapping("/payments/{id}/pay")
    public InstallmentView pay(@PathVariable Long id, Authentication authentication) {
        return policies.markPaid(customers.current(authentication), id);
    }
}
