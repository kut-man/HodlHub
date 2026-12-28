package com.example.hodlhub.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.service.CoinService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(CoinController.class)
class CoinControllerTest extends ControllerTest {

  @MockitoBean private CoinService coinService;

  @Test
  void getCoins_Anonymous_ReturnsUnauthorized() throws Exception {
    mockMvc.perform(get("/coin")).andExpect(status().isUnauthorized());
  }
}
