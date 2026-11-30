package com.healthdekho.repository;

import com.healthdekho.model.CustomerCredential;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerCredentialRepository extends JpaRepository<CustomerCredential, Long> {
    Optional<CustomerCredential> findByUsernameIgnoreCase(String username);
    boolean existsByUsernameIgnoreCase(String username);
}
