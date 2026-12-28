package com.example.hodlhub.controller;

import com.example.hodlhub.dto.request.AuthRegistrationInput;
import com.example.hodlhub.service.RegistrationService;
import com.example.hodlhub.util.ApiResponse;
import com.example.hodlhub.util.validators.UserValidator;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

  private final RegistrationService registrationService;
  private final UserValidator userValidator;

  public AuthController(RegistrationService registrationService, UserValidator userValidator) {
    this.registrationService = registrationService;
    this.userValidator = userValidator;
  }

  @PostMapping("/register")
  public ResponseEntity<ApiResponse<Void>> register(
      @RequestBody @Valid AuthRegistrationInput input, BindingResult bindingResult) {

    userValidator.validate(input, bindingResult);
    if (bindingResult.hasErrors()) {
      HttpStatus status = HttpStatus.BAD_REQUEST;
      ApiResponse<Void> response = new ApiResponse<>(status, bindingResult, "/portfolio");
      return new ResponseEntity<>(response, status);
    }

    registrationService.registerUser(input);

    HttpStatus status = HttpStatus.CREATED;
    ApiResponse<Void> response =
        new ApiResponse<>(
            status,
            "Registration was successful. Please verify your email to complete your account setup.",
            "/auth");

    return new ResponseEntity<>(response, status);
  }

  @GetMapping("/verify-email")
  public ResponseEntity<ApiResponse<Void>> verifyEmail(
      @RequestParam("code") String verificationCode, @RequestParam("email") String email) {

    boolean isVerified = registrationService.verifyEmail(email, verificationCode);

    if (isVerified) {
      HttpStatus status = HttpStatus.OK;
      ApiResponse<Void> response =
          new ApiResponse<>(status, "Email verified successfully", "/auth");
      return new ResponseEntity<>(response, status);
    } else {
      HttpStatus status = HttpStatus.BAD_REQUEST;
      ApiResponse<Void> response =
          new ApiResponse<>(status, "Invalid or expired verification code", "/auth");
      return new ResponseEntity<>(response, status);
    }
  }
}
