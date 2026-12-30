package com.example.hodlhub.controller;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import com.example.hodlhub.config.SecurityConfig;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.UserRepository;
import com.example.hodlhub.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@Import(SecurityConfig.class)
abstract class ControllerTest {

  protected static final String EMAIL = "test@example.com";

  @Autowired protected MockMvc mockMvc;
  @MockitoBean protected UserRepository userRepository;

  protected static RequestPostProcessor loggedIn() {
    User user = new User();
    user.setEmail(EMAIL);
    return user(new UserPrincipal(user));
  }
}
