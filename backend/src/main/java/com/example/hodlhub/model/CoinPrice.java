package com.example.hodlhub.model;

/** The live price of a coin in USD, and its changes in percent. */
public record CoinPrice(double current, double change1h, double change24h, double change7d) {}
