package com.healthdekho.controller;

import com.healthdekho.dto.ApiDtos.*;
import com.healthdekho.service.CustomerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.*;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final CustomerService customers;

    public AuthController(AuthenticationManager authenticationManager, CustomerService customers) {
        this.authenticationManager = authenticationManager;
        this.customers = customers;
    }

    @PostMapping("/login")
    public CustomerView login(@Valid @RequestBody LoginRequest request, HttpServletRequest servletRequest) {
        try {
            var auth = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.username(), request.password()));
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            SecurityContextHolder.setContext(context);
            servletRequest.getSession(true);
            new HttpSessionSecurityContextRepository().saveContext(context, servletRequest, null);
            return customers.view(customers.current(auth));
        } catch (AuthenticationException exception) {
            throw new BadCredentialsException("Invalid username or password");
        }
    }

    @GetMapping("/me")
    public CustomerView me(org.springframework.security.core.Authentication authentication) {
        return customers.view(customers.current(authentication));
    }
}
