package com.example.hodlhub.dto.request;

import com.example.hodlhub.util.annotations.ValidTransactionType;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record TransactionInput(
    @ValidTransactionType String transactionType,
    @NotNull(message = "Transaction amount is empty!")
        @Positive(message = "Transaction amount must be greater than 0!")
        @Digits(
            integer = 9,
            fraction = 9,
            message =
                "Transaction amount can have at most 9 digits before and after the decimal point!")
        BigDecimal amount,
    @NotNull(message = "Transaction coin is empty!") String coin,
    @NotNull(message = "Transaction price per coin is empty!")
        @PositiveOrZero(message = "Transaction price per coin can't be negative!")
        @Digits(
            integer = 9,
            fraction = 9,
            message =
                "Transaction price per coin can have at most 9 digits before and after the decimal point!")
        BigDecimal pricePerCoin,
    @Min(value = 0, message = "Transaction portfolio ID is empty!") int portfolioId,
    String date) {}
