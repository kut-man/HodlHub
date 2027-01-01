package com.example.hodlhub;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public final class TestTransactions {
  private TestTransactions() {}

  public static Coin coin(String ticker) {
    Coin coin = new Coin();
    coin.setTicker(ticker);
    coin.setName(ticker);
    return coin;
  }

  /** A transaction with USD: coins came in if the change is above zero. */
  public static Transaction transaction(String ticker, double change, double value) {
    return with(new Transaction(), ticker, change, value);
  }

  public static Transaction transaction(String ticker, double change, double value, String day) {
    Transaction transaction = transaction(ticker, change, value);
    transaction.setDate(OffsetDateTime.parse(day + "T12:00:00Z"));
    transaction.setPortfolio(new Portfolio());
    return transaction;
  }

  /** Adds what the coin was traded with. */
  public static Transaction with(
      Transaction transaction, String ticker, double change, double value) {
    transaction.addEntry(coin(ticker), BigDecimal.valueOf(change), BigDecimal.valueOf(value));
    return transaction;
  }
}
