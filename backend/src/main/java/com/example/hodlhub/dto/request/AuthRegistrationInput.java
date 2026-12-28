package com.example.hodlhub.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AuthRegistrationInput(
    @NotBlank(message = "Name is missing!") @Size(min = 2, max = 100, message = "Invalid Name!")
        String name,
    @NotEmpty(message = "Email is missing!") @Email(message = "Email should be valid!")
        String email,
    @NotEmpty(message = "Password is missing!")
        @Size(min = 8, message = "Password should be at least 8 characters!")
        @Pattern(regexp = ".*\\d.*", message = "Password must contain at least one number!")
        String password,
    @NotBlank(message = "reCAPTCHA verification is required!") String recaptchaToken) {

  // Spring logs request bodies at debug level, so the password and token must stay out.
  @Override
  public String toString() {
    return "AuthRegistrationInput[name=" + name + ", email=" + email + "]";
  }
}
