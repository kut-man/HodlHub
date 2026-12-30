package com.example.hodlhub.service;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.repository.CoinRepository;
import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CoinService {

  private final CoinRepository coinRepository;
  private final CoinPriceService coinPriceService;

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

  // The price is only a suggestion here, so people can still add a transaction without it.
  private Map<String, CoinPrice> getPricesIfAvailable() {
    try {
      return coinPriceService.getPrices();
    } catch (PricesUnavailableException e) {
      return Map.of();
    }
  }
}
