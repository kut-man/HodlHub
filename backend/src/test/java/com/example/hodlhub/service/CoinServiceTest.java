package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.repository.CoinRepository;
import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class CoinServiceTest {
  private final CoinRepository coinRepository = mock();
  private final CoinPriceService coinPriceService = mock();
  private final CoinService service = new CoinService(coinRepository, coinPriceService);

  @Test
  void getCoinsWithPrices_PricesUnavailable_ReturnsCoinsWithoutPrice() {
    when(coinRepository.findAll()).thenReturn(List.of(coin("BTC")));
    when(coinPriceService.getPrices()).thenThrow(new PricesUnavailableException());

    assertThat(service.getCoinsWithPrices())
        .singleElement()
        .extracting(Coin::getCurrentPrice)
        .isNull();
  }

  @Test
  void getCoinsWithPrices_RemovedCoin_HasNoPrice() {
    when(coinRepository.findAll()).thenReturn(List.of(coin("BTC"), coin("OLD")));
    when(coinPriceService.getPrices()).thenReturn(Map.of("BTC", new CoinPrice(48000, 0, 0, 0)));

    assertThat(service.getCoinsWithPrices())
        .extracting(Coin::getCurrentPrice)
        .containsExactly(48000.0, null);
  }

  private static Coin coin(String ticker) {
    Coin coin = new Coin();
    coin.setTicker(ticker);
    return coin;
  }
}
