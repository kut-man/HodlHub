package com.example.hodlhub.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.service.CoinService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(CoinController.class)
class CoinControllerTest extends ControllerTest {

  @MockitoBean private CoinService coinService;

  @Test
  void getCoins_ReturnsCoins() throws Exception {
    when(coinService.getCoinsWithPrices())
        .thenReturn(List.of(coin("BTC", "Bitcoin", 50000.0), coin("ETH", "Ethereum", 3000.0)));

    mockMvc
        .perform(get("/coin").with(loggedIn()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.length()").value(2))
        .andExpect(jsonPath("$.data[0].ticker").value("BTC"))
        .andExpect(jsonPath("$.data[0].name").value("Bitcoin"))
        .andExpect(jsonPath("$.data[0].currentPrice").value(50000.0))
        .andExpect(jsonPath("$.data[1].ticker").value("ETH"));
  }

  @Test
  void getCoins_Anonymous_ReturnsUnauthorized() throws Exception {
    mockMvc.perform(get("/coin")).andExpect(status().isUnauthorized());
  }

  private static Coin coin(String ticker, String name, double price) {
    Coin coin = new Coin();
    coin.setTicker(ticker);
    coin.setName(name);
    coin.setCurrentPrice(price);
    return coin;
  }
}
