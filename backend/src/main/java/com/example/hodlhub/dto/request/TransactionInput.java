package com.example.hodlhub.dto.request;

import com.example.hodlhub.util.annotations.ValidTransactionType;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

/**
 * A coin that was bought or sold, and what it was traded with: another coin, or {@link #USD}. The
 * price and the total are in that currency. The total is only there if the user entered it, because
 * a price calculated from it is rounded.
 */
public record TransactionInput(
    @ValidTransactionType String transactionType,
    @NotNull(message = "Transaction amount is empty!")
        @Positive(message = "Transaction amount must be greater than 0!")
        @Digits(integer = 15, fraction = 9, message = "Transaction amount has too many digits!")
        BigDecimal amount,
    @NotNull(message = "Transaction coin is empty!") String coin,
    @NotNull(message = "Transaction currency is empty!") String currency,
    @NotNull(message = "Transaction price per coin is empty!")
        @Min(value = 0, message = "Transaction price per coin is negative!")
        @Digits(
            integer = 15,
            fraction = 9,
            message = "Transaction price per coin has too many digits!")
        BigDecimal pricePerCoin,
    @PositiveOrZero(message = "Transaction total is negative!")
        @Digits(integer = 15, fraction = 18, message = "Transaction total has too many digits!")
        BigDecimal total,
    @Min(value = 0, message = "Transaction portfolio ID is empty!") int portfolioId,
    @NotNull(message = "Transaction date is empty!") OffsetDateTime date) {

  public static final String USD = "USD";

  // The user's clock can be a little ahead of ours.
  @AssertTrue(message = "Transaction date is in the future!")
  public boolean isDateInPast() {
    return date == null || date.isBefore(OffsetDateTime.now().plusMinutes(5));
  }
}
