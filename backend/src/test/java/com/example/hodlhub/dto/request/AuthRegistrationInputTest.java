package com.example.hodlhub.dto.request;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class AuthRegistrationInputTest {

  @Test
  void toString_LeavesOutSecrets() {
    AuthRegistrationInput input =
        new AuthRegistrationInput("Test User", "test@example.com", "password1", "captcha-token");

    assertThat(input.toString()).doesNotContain("password1", "captcha-token");
  }
}
