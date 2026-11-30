package com.healthdekho.controller;

import com.healthdekho.model.Customer;
import com.healthdekho.model.CustomerCredential;
import com.healthdekho.repository.CustomerRepository;
import com.healthdekho.repository.CustomerCredentialRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class SignUpController {
    private final CustomerRepository customers;
    private final CustomerCredentialRepository credentials;
    private final PasswordEncoder passwordEncoder;

    public SignUpController(CustomerRepository customers, CustomerCredentialRepository credentials, PasswordEncoder passwordEncoder) {
        this.customers = customers;
        this.credentials = credentials;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/signup")
    public SignUpForm signUpForm() {
        return new SignUpForm(List.of(
                new SignUpField("name", "Full name", "text"),
                new SignUpField("username", "Email address", "email"),
                new SignUpField("password", "Password", "password"),
                new SignUpField("phone", "Phone number", "tel"),
                new SignUpField("dateOfBirth", "Date of birth", "date")
        ));
    }

    @PostMapping("/signup")
    @Transactional
    public ResponseEntity<Map<String, String>> signUp(@RequestBody SignUpRequest request) {
        if (request.username() == null || request.username().isBlank()
                || request.password() == null || request.password().isBlank()
                || request.name() == null || request.name().isBlank()
                || request.phone() == null || request.phone().isBlank()
                || request.dateOfBirth() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All customer fields are required");
        }

        String username = request.username().trim();
        if (credentials.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This email already has sign-in credentials");
        }

        Customer customer = customers.findByEmailIgnoreCase(username).orElseGet(() -> customers.saveAndFlush(
                new Customer(request.name().trim(), request.dateOfBirth(), username, request.phone().trim(), null)));
        credentials.save(new CustomerCredential(customer, username, passwordEncoder.encode(request.password())));

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Account created successfully"));
    }

    public record SignUpRequest(
            String username,
            String password,
            String name,
            String phone,
            LocalDate dateOfBirth
    ) {}

    public record SignUpForm(List<SignUpField> fields) {}

    public record SignUpField(String name, String label, String type) {}
}
