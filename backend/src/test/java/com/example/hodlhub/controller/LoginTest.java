package com.example.hodlhub.controller;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestBuilders.formLogin;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.model.User;
import com.example.hodlhub.service.UserPrincipalService;
import com.example.hodlhub.service.UserService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(UserController.class)
@Import(UserPrincipalService.class)
class LoginTest extends ControllerTest {

  @Autowired private PasswordEncoder passwordEncoder;
  @MockitoBean private UserService userService;

  @Test
  void login_AfterFiveWrongPasswords_RefusesRightPassword() throws Exception {
    givenUser("ann@example.com");
    failLogin("ann@example.com", 5);

    mockMvc
        .perform(formLogin().user("ann@example.com").password("right"))
        .andExpect(status().isTooManyRequests())
        .andExpect(
            jsonPath("$.message").value("Too many attempts. Please try again in 15 minutes."));
  }

  @Test
  void login_RightPassword_StartsCountingAgain() throws Exception {
    givenUser("bob@example.com");
    failLogin("bob@example.com", 4);
    mockMvc
        .perform(formLogin().user("bob@example.com").password("right"))
        .andExpect(status().isOk());
    failLogin("bob@example.com", 4);

    mockMvc
        .perform(formLogin().user("bob@example.com").password("right"))
        .andExpect(status().isOk());
  }

  @Test
  void login_UnknownEmail_IsNotCounted() throws Exception {
    failLogin("nobody@example.com", 6);
  }

  private void givenUser(String email) {
    User user = new User();
    user.setEmail(email);
    user.setPassword(passwordEncoder.encode("right"));
    when(userRepository.findByEmail(email)).thenReturn(Optional.of(user));
    when(userRepository.existsByEmail(email)).thenReturn(true);
  }

  private void failLogin(String email, int times) throws Exception {
    for (int i = 0; i < times; i++) {
      mockMvc
          .perform(formLogin().user(email).password("wrong"))
          .andExpect(status().isUnauthorized());
    }
  }
}
