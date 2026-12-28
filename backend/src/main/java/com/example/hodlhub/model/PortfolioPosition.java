package com.example.hodlhub.model;

public record PortfolioPosition(
    double amountHeld, double totalCost, double totalSpent, double realizedProfit) {}
