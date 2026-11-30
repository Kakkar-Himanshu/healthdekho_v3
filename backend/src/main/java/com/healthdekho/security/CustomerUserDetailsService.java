package com.healthdekho.security;

import com.healthdekho.repository.CustomerCredentialRepository;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class CustomerUserDetailsService implements UserDetailsService {
    private final CustomerCredentialRepository credentials;

    public CustomerUserDetailsService(CustomerCredentialRepository credentials) {
        this.credentials = credentials;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        var credential = credentials.findByUsernameIgnoreCase(username).orElseThrow(() -> new UsernameNotFoundException("Customer was not found"));
        return User.withUsername(credential.getUsername()).password(credential.getPasswordHash()).roles("CUSTOMER").build();
    }
}
