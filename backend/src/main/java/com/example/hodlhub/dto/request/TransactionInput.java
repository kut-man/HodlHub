package com.example.hodlhub.dto.request;

import com.example.hodlhub.util.annotations.ValidTransactionType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record TransactionInput(
    @ValidTransactionType String transactionType,
    @Min(value = 0, message = "Transaction amount is empty!") double amount,
    @NotNull(message = "Transaction coin is empty!") String coin,
    @Min(value = 0, message = "Transaction price per coin is empty!") float pricePerCoin,
    @Min(value = 0, message = "Transaction portfolio ID is empty!") int portfolioId,
    String date) {}
