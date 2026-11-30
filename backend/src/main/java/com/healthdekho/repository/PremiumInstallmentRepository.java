package com.healthdekho.repository;

import com.healthdekho.model.PremiumInstallment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PremiumInstallmentRepository extends JpaRepository<PremiumInstallment, Long> {
    List<PremiumInstallment> findByCustomerPolicyCustomerIdOrderByDueDateAsc(Long customerId);

    Optional<PremiumInstallment> findByIdAndCustomerPolicyCustomerId(Long id, Long customerId);
}
