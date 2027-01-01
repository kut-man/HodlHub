package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.repository.CoinRepository;
import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class CoinServiceTest {
  private final CoinRepository coinRepository = mock();
  private final CoinPriceService coinPriceService = mock();
  private final BinanceApiClient binanceApiClient = mock();
  private final CoinService service =
      new CoinService(coinRepository, coinPriceService, binanceApiClient);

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

  @Test
  void getPriceAt_OtherCoin_ComparesBothPrices() {
    when(coinRepository.findByTicker("SOL")).thenReturn(Optional.of(coin("SOL")));
    when(coinRepository.findByTicker("DOT")).thenReturn(Optional.of(coin("DOT")));
    when(binanceApiClient.fetchPriceAt("SOL", Instant.EPOCH)).thenReturn(Optional.of(80.0));
    when(binanceApiClient.fetchPriceAt("DOT", Instant.EPOCH)).thenReturn(Optional.of(2.0));

    assertThat(service.getPriceAt("SOL", "DOT", Instant.EPOCH)).contains(40.0);
    assertThat(service.getPriceAt("SOL", "USD", Instant.EPOCH)).contains(80.0);
  }

  private static Coin coin(String ticker) {
    Coin coin = new Coin();
    coin.setTicker(ticker);
    return coin;
  }
}
