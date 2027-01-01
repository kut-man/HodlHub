package com.example.hodlhub.dto.response;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.TransactionEntry;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;

/** The price and the total are in the currency, and the value in USD. */
public record TransactionResponse(
    int id,
    String transactionType,
    String ticker,
    String name,
    BigDecimal amount,
    String currency,
    BigDecimal pricePerCoin,
    BigDecimal total,
    double value,
    OffsetDateTime date) {
  private static final int PRICE_SCALE = 9;

  public static TransactionResponse from(Transaction transaction) {
    TransactionEntry coin = transaction.getEntries().getFirst();
    TransactionEntry currency =
        transaction.getEntries().size() > 1 ? transaction.getEntries().get(1) : null;
    BigDecimal amount = coin.getChange().abs();
    BigDecimal total = currency == null ? coin.getValue() : currency.getChange().abs();

    return new TransactionResponse(
        transaction.getId(),
        coin.getChange().signum() > 0 ? "buy" : "sell",
        coin.getCoin().getTicker(),
        coin.getCoin().getName(),
        amount,
        currency == null ? TransactionInput.USD : currency.getCoin().getTicker(),
        total.divide(amount, PRICE_SCALE, RoundingMode.HALF_UP).stripTrailingZeros(),
        total,
        coin.getValue().doubleValue(),
        transaction.getDate());
  }
}
