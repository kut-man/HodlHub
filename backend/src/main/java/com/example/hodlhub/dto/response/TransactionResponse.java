package com.example.hodlhub.dto.response;

import com.example.hodlhub.model.Transaction;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record TransactionResponse(
    int id,
    String transactionType,
    String ticker,
    String name,
    BigDecimal amount,
    BigDecimal pricePerCoin,
    OffsetDateTime date) {

  public static TransactionResponse from(Transaction transaction) {
    return new TransactionResponse(
        transaction.getId(),
        transaction.getTransactionType().name().toLowerCase(),
        transaction.getCoin().getTicker(),
        transaction.getCoin().getName(),
        transaction.getAmount(),
        transaction.getPricePerCoin(),
        transaction.getDate());
  }
}
