package com.healthdekho.repository;

import com.healthdekho.model.PolicyRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PolicyRecommendationRepository extends JpaRepository<PolicyRecommendation, Long> {
    List<PolicyRecommendation> findByCustomerIdOrderByGeneratedAtDesc(Long customerId);
}
