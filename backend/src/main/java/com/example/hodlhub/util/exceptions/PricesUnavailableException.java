package com.example.hodlhub.util.exceptions;

public class PricesUnavailableException extends RuntimeException {
  public PricesUnavailableException() {
    super("Live prices are unavailable right now. Please try again in a moment.");
  }
}
