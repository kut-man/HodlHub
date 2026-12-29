package com.example.hodlhub.util.exceptions;

public class NotEnoughCoinsException extends RuntimeException {
  private static final String DEFAULT_MESSAGE =
      "Not enough coins to sell! Please check the quantity and the date.";
  private final String path;

  public NotEnoughCoinsException(String message, String path) {
    super(message);
    this.path = path;
  }

  public NotEnoughCoinsException(String path) {
    super(DEFAULT_MESSAGE);
    this.path = path;
  }

  public String getPath() {
    return path;
  }
}
