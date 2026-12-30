package com.example.hodlhub.util;

import com.example.hodlhub.util.exceptions.CoinNotExistsException;
import com.example.hodlhub.util.exceptions.EmailSendingException;
import com.example.hodlhub.util.exceptions.NotEnoughCoinsException;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import com.example.hodlhub.util.exceptions.RecaptchaVerificationException;
import com.example.hodlhub.util.exceptions.ResourceNotFoundException;
import com.example.hodlhub.util.exceptions.TooManyAttemptsException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

  @ExceptionHandler(value = {PortfolioNotExistsException.class})
  public ResponseEntity<ApiResponse<Void>> handlePortfolioNotFoundException(
      PortfolioNotExistsException e) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), e.getPath());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {CoinNotExistsException.class})
  public ResponseEntity<ApiResponse<Void>> handleCoinNotFoundException(CoinNotExistsException e) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), e.getPath());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {NotEnoughCoinsException.class})
  public ResponseEntity<ApiResponse<Void>> handleNotEnoughCoinsException(
      NotEnoughCoinsException e) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), e.getPath());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {RecaptchaVerificationException.class})
  public ResponseEntity<ApiResponse<Void>> handleRecaptchaVerificationException(
      RecaptchaVerificationException e) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), e.getPath());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {ResourceNotFoundException.class})
  public ResponseEntity<ApiResponse<Void>> handleResourceNotFoundException(
      ResourceNotFoundException e) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), e.getPath());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {TooManyAttemptsException.class})
  public ResponseEntity<ApiResponse<Void>> handleTooManyAttemptsException(
      TooManyAttemptsException e) {
    HttpStatus status = HttpStatus.TOO_MANY_REQUESTS;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), e.getPath());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {EmailSendingException.class})
  public ResponseEntity<ApiResponse<Void>> handleResourceNotFoundException(
      EmailSendingException e) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), e.getPath());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {PricesUnavailableException.class})
  public ResponseEntity<ApiResponse<Void>> handlePricesUnavailableException(
      PricesUnavailableException e, HttpServletRequest request) {
    HttpStatus status = HttpStatus.SERVICE_UNAVAILABLE;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), request.getRequestURI());
    return new ResponseEntity<>(response, status);
  }

  // For example a date in the wrong format, from a page that was open during an update.
  @ExceptionHandler(value = {HttpMessageNotReadableException.class})
  public ResponseEntity<ApiResponse<Void>> handleUnreadableRequest(HttpServletRequest request) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response =
        new ApiResponse<>(
            status,
            "We couldn't read your request. Please reload the page and try again.",
            request.getRequestURI());
    return new ResponseEntity<>(response, status);
  }

  @ExceptionHandler(value = {IllegalArgumentException.class})
  public ResponseEntity<ApiResponse<Void>> handleIllegalArgumentException(
      IllegalArgumentException e) {
    HttpStatus status = HttpStatus.BAD_REQUEST;
    ApiResponse<Void> response = new ApiResponse<>(status, e.getMessage(), "/portfolio");
    return new ResponseEntity<>(response, status);
  }
}
