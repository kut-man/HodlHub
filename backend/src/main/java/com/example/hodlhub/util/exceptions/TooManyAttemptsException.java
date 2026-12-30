package com.example.hodlhub.util.exceptions;

import com.example.hodlhub.security.AttemptLimiter;

public class TooManyAttemptsException extends RuntimeException {
  private final String path;

  public TooManyAttemptsException(String path) {
    super(AttemptLimiter.MESSAGE);
    this.path = path;
  }

  public String getPath() {
    return path;
  }
}
