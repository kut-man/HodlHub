package com.example.hodlhub.model;

import java.math.BigDecimal;

public record PortfolioPosition(
    BigDecimal amountHeld,
    BigDecimal totalCost,
    BigDecimal totalSpent,
    BigDecimal realizedProfit) {}
