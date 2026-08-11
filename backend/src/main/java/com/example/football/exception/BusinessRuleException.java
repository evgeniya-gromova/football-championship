package com.example.football.exception;

import org.springframework.http.HttpStatus;

import java.util.Map;

public class BusinessRuleException extends RuntimeException {

    private final HttpStatus status;
    private final Map<String, String> fieldErrors;

    public BusinessRuleException(HttpStatus status, String message) {
        this(status, message, Map.of());
    }

    public BusinessRuleException(HttpStatus status, String message, Map<String, String> fieldErrors) {
        super(message);
        this.status = status;
        this.fieldErrors = Map.copyOf(fieldErrors);
    }

    public static BusinessRuleException validation(String message, String field, String fieldMessage) {
        return new BusinessRuleException(HttpStatus.BAD_REQUEST, message, Map.of(field, fieldMessage));
    }

    public static BusinessRuleException conflict(String message) {
        return new BusinessRuleException(HttpStatus.CONFLICT, message);
    }

    public HttpStatus getStatus() {
        return status;
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}

