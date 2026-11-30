package com.healthdekho.service;

import com.healthdekho.dto.ApiDtos.*;
import com.healthdekho.model.*;
import com.healthdekho.repository.*;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class RecommendationService {
    private static final Pattern CODE = Pattern.compile("([A-Z0-9][A-Z0-9-]{1,30})");
    private static final Logger logger = LoggerFactory.getLogger(RecommendationService.class);
    private final InsuranceProductRepository products;
    private final CustomerPolicyRepository policies;
    private final PolicyRecommendationRepository recommendations;
    private final ChatClient.Builder chatClientBuilder;
    private final boolean aiEnabled;

    public RecommendationService(InsuranceProductRepository products, CustomerPolicyRepository policies, PolicyRecommendationRepository recommendations, ObjectProvider<ChatClient.Builder> builder, @Value("${app.ai.enabled:false}") boolean aiEnabled) {
        this.products = products;
        this.policies = policies;
        this.recommendations = recommendations;
        this.chatClientBuilder = builder.getIfAvailable();
        this.aiEnabled = aiEnabled;
    }

    @Transactional
    public List<RecommendationView> generate(Customer customer, RecommendationRequest request) {
        LocalDate dob = request.dateOfBirth() == null ? customer.getDateOfBirth() : request.dateOfBirth();
        if (dob.isAfter(LocalDate.now())) throw new IllegalArgumentException("Date of Birth cannot be in the future");
        int age = Period.between(dob, LocalDate.now()).getYears();
        var registered = policies.findByCustomerIdOrderByPolicyStartDateDesc(customer.getId()).stream().map(p -> p.getProduct().getId()).collect(java.util.stream.Collectors.toSet());
        var candidates = products.findByActiveTrue().stream().filter(p -> !registered.contains(p.getId())).filter(p -> age >= p.getMinimumEntryAge() && age <= p.getMaximumEntryAge()).filter(p -> request.preferredPolicyTerm() == null || p.getPolicyTerm() == request.preferredPolicyTerm()).filter(p -> request.insuranceType() == null || request.insuranceType().isBlank() || p.getPolicyType().equalsIgnoreCase(request.insuranceType())).toList();
        if (candidates.isEmpty()) return List.of();
        var details = aiEnabled && chatClientBuilder != null ? askModel(candidates, age, request) : Map.<String, String[]>of();
        var result = new ArrayList<RecommendationView>();
        for (var product : candidates) {
            var generated = details.get(product.getProductCode());
            if (generated == null) generated = fallback(product, age, request);
            var goal = request.insuranceGoalsAndPreferences();
            var saved = recommendations.save(new PolicyRecommendation(customer, product, goal, age, generated[0], generated[1]));
            result.add(new RecommendationView(product.getProductCode(), product.getPolicyName(), product.getPolicyType(), product.getPolicyTerm(), product.getSumInsured(), product.getPremiumFrequency(), product.getPremiumAmount(), saved.getRecommendationReason(), saved.getSuitability(), saved.getGeneratedAt() == null ? null : saved.getGeneratedAt().toInstant(java.time.ZoneOffset.UTC)));
        }
        return result;
    }

    private Map<String, String[]> askModel(List<InsuranceProduct> candidates, int age, RecommendationRequest request) {
        try {
            String catalog = candidates.stream().map(p -> p.getProductCode() + " | " + p.getPolicyName() + " | " + p.getPolicyType() + " | " + p.getPolicyTerm() + " years | sum insured " + p.getSumInsured() + " | premium " + p.getPremiumFrequency() + " " + p.getPremiumAmount()).collect(java.util.stream.Collectors.joining("\n"));
            String prompt = "Customer age: " + age + ". Goals/preferences: " + Objects.toString(request.insuranceGoalsAndPreferences(), "not provided") + ". Preferred term: " + Objects.toString(request.preferredPolicyTerm(), "any") + ". Type: " + Objects.toString(request.insuranceType(), "any") + ".\nOnly recommend codes from this catalog. Return one line per suitable product exactly as PRODUCT_CODE | recommendation reason | suitability. Do not invent a product code or financial detail.\nCATALOG:\n" + catalog;
            String response = chatClientBuilder.build().prompt().system("You are an insurance product assistant. Explain fit in plain language. Do not make guarantees or provide legal or financial certainty.").user(prompt).call().content();
            var allowed = new HashSet<String>();
            candidates.forEach(p -> allowed.add(p.getProductCode()));
            var parsed = new LinkedHashMap<String, String[]>();
            for (String line : Objects.toString(response, "").split("\\R")) {
                String[] parts = line.split("\\|", 3);
                if (parts.length == 3) {
                    String code = parts[0].trim();
                    if (CODE.matcher(code).matches() && allowed.contains(code))
                        parsed.putIfAbsent(code, new String[]{parts[1].trim(), parts[2].trim()});
                }
            }
            return parsed;
        } catch (RuntimeException exception) {
            logger.warn("AI recommendation generation failed; using eligibility-based recommendations", exception);
            return Map.of();
        }
    }

    private String[] fallback(InsuranceProduct product, int age, RecommendationRequest request) {
        String goal = Objects.toString(request.insuranceGoalsAndPreferences(), "").trim();
        String reason = goal.isBlank() ? product.getPolicyType() + " coverage with a " + product.getPolicyTerm() + " year term is available for your age group." : "This " + product.getPolicyType().toLowerCase(Locale.ROOT) + " product may support your stated goal: " + goal + ".";
        String suitability = "Eligible at age " + age + "; review the " + product.getPremiumFrequency().toLowerCase(Locale.ROOT) + " premium of " + product.getPremiumAmount() + " against your budget.";
        return new String[]{reason, suitability};
    }

    public List<RecommendationView> history(Customer customer) {
        return recommendations.findByCustomerIdOrderByGeneratedAtDesc(customer.getId()).stream().map(r -> {
            var p = r.getProduct();
            return new RecommendationView(p.getProductCode(), p.getPolicyName(), p.getPolicyType(), p.getPolicyTerm(), p.getSumInsured(), p.getPremiumFrequency(), p.getPremiumAmount(), r.getRecommendationReason(), r.getSuitability(), r.getGeneratedAt() == null ? null : r.getGeneratedAt().toInstant(java.time.ZoneOffset.UTC));
        }).toList();
    }
}
