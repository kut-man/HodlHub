package com.example.hodlhub.util;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.validation.BindingResult;

public record ApiResponse<T>(
    int status,
    T data,
    String code,
    String message,
    List<FieldError> errors,
    String path,
    LocalDateTime timestamp) {

  public ApiResponse(HttpStatus status, T data, String path) {
    this(status, data, null, null, path);
  }

  public ApiResponse(HttpStatus status, String message, String path) {
    this(status, null, message, null, path);
  }

  public ApiResponse(HttpStatus status, BindingResult bindingResult, String path) {
    this(
        status,
        null,
        "Validation failed. Please check your inputs.",
        bindingResult.getFieldErrors().stream()
            .map(error -> new FieldError(error.getField(), error.getDefaultMessage()))
            .toList(),
        path);
  }

  private ApiResponse(
      HttpStatus status, T data, String message, List<FieldError> errors, String path) {
    this(
        status.value(), data, status.getReasonPhrase(), message, errors, path, LocalDateTime.now());
  }

  public record FieldError(String field, String message) {}
}
