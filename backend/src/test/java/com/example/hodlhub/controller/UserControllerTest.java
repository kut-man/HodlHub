package com.example.hodlhub.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.model.User;
import com.example.hodlhub.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(UserController.class)
class UserControllerTest extends ControllerTest {

  @MockitoBean private UserService userService;

  @Test
  void getUser_NeverReturnsPassword() throws Exception {
    when(userService.getUser(EMAIL)).thenReturn(user());

    mockMvc
        .perform(get("/user").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.email").value(EMAIL))
        .andExpect(jsonPath("$.data.password").doesNotExist());
  }

  @Test
  void updateUser_BlankName_ReturnsBadRequest() throws Exception {
    mockMvc
        .perform(
            put("/user")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"name": "  "}
                    """))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors[0].message").value("Name is missing!"));

    verify(userService, never()).update(any(User.class));
  }

  private static User user() {
    User user = new User();
    user.setEmail(EMAIL);
    user.setPassword("hash");
    return user;
  }
}
