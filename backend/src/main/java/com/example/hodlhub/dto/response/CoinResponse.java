package com.example.hodlhub.dto.response;

import com.example.hodlhub.model.Coin;

public record CoinResponse(int id, String name, String ticker, Double currentPrice) {

  public static CoinResponse from(Coin coin) {
    return new CoinResponse(coin.getId(), coin.getName(), coin.getTicker(), coin.getCurrentPrice());
  }
}
