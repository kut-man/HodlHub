package com.example.hodlhub.controller;

import static org.assertj.core.api.Assertions.assertThat;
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
import org.mockito.ArgumentCaptor;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(UserController.class)
class UserControllerTest extends ControllerTest {

  @MockitoBean private UserService userService;

  @Test
  void getUser_ReturnsUser() throws Exception {
    when(userService.getUser(EMAIL)).thenReturn(user());

    mockMvc
        .perform(get("/user").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.email").value(EMAIL))
        .andExpect(jsonPath("$.data.name").value("Test User"))
        .andExpect(jsonPath("$.data.avatar").value("A"))
        .andExpect(jsonPath("$.data.password").doesNotExist());
  }

  @Test
  void updateUser_ValidInput_ReturnsOk() throws Exception {
    when(userService.getUser(EMAIL)).thenReturn(user());

    mockMvc
        .perform(
            put("/user")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"name": "Updated Name", "avatar": "B"}
                    """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.message").value("Profile edited successfully"));

    ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
    verify(userService).update(saved.capture());
    assertThat(saved.getValue().getName()).isEqualTo("Updated Name");
    assertThat(saved.getValue().getAvatar()).isEqualTo("B");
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
    user.setName("Test User");
    user.setAvatar("A");
    user.setPassword("hash");
    return user;
  }
}
