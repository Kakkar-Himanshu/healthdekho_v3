package com.healthdekho.repository;

import com.healthdekho.model.CustomerPolicy;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerPolicyRepository extends JpaRepository<CustomerPolicy, Long> {
    List<CustomerPolicy> findByCustomerIdOrderByPolicyStartDateDesc(Long customerId);

    boolean existsByCustomerIdAndProductId(Long customerId, Long productId);

    Optional<CustomerPolicy> findByPolicyIdentifierAndCustomerId(String identifier, Long customerId);
}
