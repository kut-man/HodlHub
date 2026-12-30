package com.example.hodlhub.service;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.repository.CoinRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CoinPriceService {
  private static final Duration MAX_AGE = Duration.ofSeconds(30);

  private final CoinRepository coinRepository;
  private final BinanceApiClient binanceApiClient;
  private Map<String, CoinPrice> prices = Map.of();
  private Instant expiresAt = Instant.MIN;

  /**
   * The prices of our coins by ticker, shared by all users. A coin that Binance doesn't know is
   * missing.
   */
  public synchronized Map<String, CoinPrice> getPrices() {
    if (Instant.now().isAfter(expiresAt)) {
      prices = fetchPrices();
      expiresAt = Instant.now().plus(MAX_AGE);
    }
    return prices;
  }

  private Map<String, CoinPrice> fetchPrices() {
    Map<String, Double> current = binanceApiClient.fetchPrices();
    List<String> tickers =
        coinRepository.findAll().stream()
            .map(Coin::getTicker)
            .filter(current::containsKey)
            .toList();
    Map<String, Double> changes1h = binanceApiClient.fetchPriceChanges(tickers, "1h");
    Map<String, Double> changes24h = binanceApiClient.fetchPriceChanges(tickers, "1d");
    Map<String, Double> changes7d = binanceApiClient.fetchPriceChanges(tickers, "7d");

    return tickers.stream()
        .collect(
            Collectors.toMap(
                Function.identity(),
                ticker ->
                    new CoinPrice(
                        current.get(ticker),
                        changes1h.getOrDefault(ticker, 0.0),
                        changes24h.getOrDefault(ticker, 0.0),
                        changes7d.getOrDefault(ticker, 0.0))));
  }
}
