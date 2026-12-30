package com.example.hodlhub.service;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.repository.CoinRepository;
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
    Map<String, CoinPrice> prices = coinPriceService.getPrices();

    coinList.forEach(coin -> {
      CoinPrice price = prices.get(coin.getTicker());
      coin.setCurrentPrice(price != null ? price.current() : 0.0);
    });

    return coinList;
  }
}
