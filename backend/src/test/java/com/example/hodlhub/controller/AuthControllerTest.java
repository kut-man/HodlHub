package com.example.hodlhub.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.dto.request.AuthRegistrationInput;
import com.example.hodlhub.repository.UserRepository;
import com.example.hodlhub.service.RegistrationService;
import com.example.hodlhub.util.validators.UserValidator;
import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(AuthController.class)
@Import(UserValidator.class)
class AuthControllerTest extends ControllerTest {

  private static final String VALID_REGISTRATION =
      """
      {
        "name": "Test User",
        "email": "test@example.com",
        "password": "password1",
        "recaptchaToken": "token"
      }
      """;

  @MockitoBean private RegistrationService registrationService;
  @MockitoBean private UserRepository userRepository;

  @Test
  void register_ValidInput_ReturnsCreated() throws Exception {
    mockMvc
        .perform(
            post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(VALID_REGISTRATION))
        .andExpect(status().isCreated());

    verify(registrationService)
        .registerUser(new AuthRegistrationInput("Test User", EMAIL, "password1", "token"));
  }

  @Test
  void register_TakenEmail_ReturnsBadRequest() throws Exception {
    when(userRepository.existsByEmail(EMAIL)).thenReturn(true);

    mockMvc
        .perform(
            post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(VALID_REGISTRATION))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors[0].message").value("This email is taken!"));

    verify(registrationService, never()).registerUser(any(AuthRegistrationInput.class));
  }

  @Test
  void verifyEmail_WrongCode_ReturnsBadRequest() throws Exception {
    when(registrationService.verifyEmail(EMAIL, "000000")).thenReturn(false);

    mockMvc
        .perform(get("/auth/verify-email").param("email", EMAIL).param("code", "000000"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.message").value("Invalid or expired verification code"));
  }
}
