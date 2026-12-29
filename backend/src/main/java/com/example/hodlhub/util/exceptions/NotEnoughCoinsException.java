package com.example.hodlhub.util.exceptions;

public class NotEnoughCoinsException extends RuntimeException {
  private final String path;

  public NotEnoughCoinsException(String message, String path) {
    super(message);
    this.path = path;
  }

  public String getPath() {
    return path;
  }
}
