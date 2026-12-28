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

import com.example.hodlhub.model.Holder;
import com.example.hodlhub.service.HolderService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(ProfileController.class)
class ProfileControllerTest extends ControllerTest {

  @MockitoBean private HolderService holderService;

  @Test
  void getHolder_ReturnsHolder() throws Exception {
    when(holderService.getHolder(EMAIL)).thenReturn(holder());

    mockMvc
        .perform(get("/user").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.email").value(EMAIL))
        .andExpect(jsonPath("$.data.name").value("Test User"))
        .andExpect(jsonPath("$.data.avatar").value("A"))
        .andExpect(jsonPath("$.data.password").doesNotExist());
  }

  @Test
  void editHolder_ValidEdit_ReturnsOk() throws Exception {
    when(holderService.getHolder(EMAIL)).thenReturn(holder());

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

    ArgumentCaptor<Holder> saved = ArgumentCaptor.forClass(Holder.class);
    verify(holderService).editHolder(saved.capture());
    assertThat(saved.getValue().getName()).isEqualTo("Updated Name");
    assertThat(saved.getValue().getAvatar()).isEqualTo("B");
  }

  @Test
  void editHolder_BlankName_ReturnsBadRequest() throws Exception {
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

    verify(holderService, never()).editHolder(any(Holder.class));
  }

  private static Holder holder() {
    Holder holder = new Holder();
    holder.setEmail(EMAIL);
    holder.setName("Test User");
    holder.setAvatar("A");
    holder.setPassword("hash");
    return holder;
  }
}
