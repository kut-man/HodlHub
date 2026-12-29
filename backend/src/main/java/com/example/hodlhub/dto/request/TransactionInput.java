package com.example.hodlhub.dto.request;

import com.example.hodlhub.util.annotations.ValidTransactionType;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record TransactionInput(
    @ValidTransactionType String transactionType,
    @NotNull(message = "Transaction amount is empty!")
        @Min(value = 0, message = "Transaction amount is negative!")
        @Digits(integer = 15, fraction = 9, message = "Transaction amount has too many digits!")
        BigDecimal amount,
    @NotNull(message = "Transaction coin is empty!") String coin,
    @NotNull(message = "Transaction price per coin is empty!")
        @Min(value = 0, message = "Transaction price per coin is negative!")
        @Digits(
            integer = 15,
            fraction = 9,
            message = "Transaction price per coin has too many digits!")
        BigDecimal pricePerCoin,
    @Min(value = 0, message = "Transaction portfolio ID is empty!") int portfolioId,
    @NotNull(message = "Transaction date is empty!") OffsetDateTime date) {

  // The user's clock can be a little ahead of ours.
  @AssertTrue(message = "Transaction date is in the future!")
  public boolean isDateInPast() {
    return date == null || date.isBefore(OffsetDateTime.now().plusMinutes(5));
  }
}
