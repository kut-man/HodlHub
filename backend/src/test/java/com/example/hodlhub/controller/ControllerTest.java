package com.example.hodlhub.controller;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import com.example.hodlhub.config.SecurityConfig;
import com.example.hodlhub.model.Holder;
import com.example.hodlhub.security.HolderDetails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@Import(SecurityConfig.class)
abstract class ControllerTest {

  protected static final String EMAIL = "test@example.com";

  @Autowired protected MockMvc mockMvc;

  protected static RequestPostProcessor loggedIn() {
    Holder holder = new Holder();
    holder.setEmail(EMAIL);
    return user(new HolderDetails(holder));
  }
}
