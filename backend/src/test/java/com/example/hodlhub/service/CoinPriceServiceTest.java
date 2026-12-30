package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.repository.CoinRepository;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class CoinPriceServiceTest {

  @Test
  void getPrices_OneCoinRemovedFromBinance_ReturnsTheOthersAndAsksOnce() {
    CoinRepository coinRepository = mock();
    BinanceApiClient binanceApiClient = mock();
    when(coinRepository.findAll()).thenReturn(List.of(coin("BTC"), coin("OLD")));
    when(binanceApiClient.fetchPrices()).thenReturn(Map.of("BTC", 48000.0, "OTHER", 1.0));
    when(binanceApiClient.fetchPriceChanges(List.of("BTC"), "1h")).thenReturn(Map.of("BTC", 1.0));
    when(binanceApiClient.fetchPriceChanges(List.of("BTC"), "1d")).thenReturn(Map.of("BTC", 24.0));
    when(binanceApiClient.fetchPriceChanges(List.of("BTC"), "7d")).thenReturn(Map.of("BTC", 7.0));
    CoinPriceService service = new CoinPriceService(coinRepository, binanceApiClient);

    assertThat(service.getPrices()).isEqualTo(Map.of("BTC", new CoinPrice(48000, 1, 24, 7)));
    service.getPrices();

    verify(binanceApiClient, times(1)).fetchPrices();
  }

  private static Coin coin(String ticker) {
    Coin coin = new Coin();
    coin.setTicker(ticker);
    return coin;
  }
}
