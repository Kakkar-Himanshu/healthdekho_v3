package com.healthdekho.config;

import com.healthdekho.dto.ApiDtos.Message;
import jakarta.validation.ConstraintViolationException;
import org.springframework.dao.DataAccessException;
import org.springframework.http.*;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(BadCredentialsException.class)
    ResponseEntity<Message> badCredentials(Exception exception) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new Message("Invalid username or password"));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Message> invalid(MethodArgumentNotValidException exception) {
        var message = exception.getBindingResult().getFieldErrors().stream().map(e -> e.getField() + " " + e.getDefaultMessage()).distinct().collect(Collectors.joining("; "));
        return ResponseEntity.badRequest().body(new Message(message));
    }

    @ExceptionHandler({IllegalArgumentException.class, ConstraintViolationException.class})
    ResponseEntity<Message> business(Exception exception) {
        return ResponseEntity.badRequest().body(new Message(exception.getMessage()));
    }

    @ExceptionHandler(NoSuchElementException.class)
    ResponseEntity<Message> missing(Exception exception) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new Message(exception.getMessage()));
    }

    @ExceptionHandler(DataAccessException.class)
    ResponseEntity<Message> database(Exception exception) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new Message("The request could not be saved. Check the database connection and try again."));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Message> unexpected(Exception exception) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new Message("Something went wrong while processing your request"));
    }
}
