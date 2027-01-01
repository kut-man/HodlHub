package com.example.hodlhub.service;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.repository.CoinRepository;
import com.example.hodlhub.util.exceptions.CoinNotExistsException;
import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CoinService {

  private final CoinRepository coinRepository;
  private final CoinPriceService coinPriceService;
  private final BinanceApiClient binanceApiClient;

  public Coin getCoinByTicker(String ticker) {
    return coinRepository.findByTicker(ticker).orElse(null);
  }

  public List<Coin> getCoins() {
    return coinRepository.findAll();
  }

  public List<Coin> getCoinsWithPrices() {
    List<Coin> coinList = getCoins();
    Map<String, CoinPrice> prices = getPricesIfAvailable();

    coinList.forEach(coin -> {
      CoinPrice price = prices.get(coin.getTicker());
      if (price != null) coin.setCurrentPrice(price.current());
    });

    return coinList;
  }

  /** What a coin was worth in another coin, or in USD. Empty if one of them had no price yet. */
  public Optional<Double> getPriceAt(String ticker, String currency, Instant time) {
    return getUsdPriceAt(ticker, time)
        .flatMap(price ->
            getUsdPriceAt(currency, time)
                .filter(currencyPrice -> currencyPrice > 0)
                .map(currencyPrice -> price / currencyPrice));
  }

  private Optional<Double> getUsdPriceAt(String ticker, Instant time) {
    if (ticker.equals(TransactionInput.USD)) return Optional.of(1.0);
    if (getCoinByTicker(ticker) == null) throw new CoinNotExistsException("/coin");
    return binanceApiClient.fetchPriceAt(ticker, time);
  }

  // The price is only a suggestion here, so people can still add a transaction without it.
  private Map<String, CoinPrice> getPricesIfAvailable() {
    try {
      return coinPriceService.getPrices();
    } catch (PricesUnavailableException e) {
      return Map.of();
    }
  }
}
