package com.example.hodlhub.security;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Allows 5 attempts per email in 15 minutes, so passwords and codes can't be guessed. It remembers
 * every email it gets, so call it only with emails from the database.
 */
public class AttemptLimiter {
  public static final String MESSAGE = "Too many attempts. Please try again in 15 minutes.";

  private static final int MAX_ATTEMPTS = 5;

  private final Cache<String, AtomicInteger> attempts =
      Caffeine.newBuilder().expireAfterWrite(Duration.ofMinutes(15)).build();

  /** Counts before the check, so attempts sent at the same moment can't all get through. */
  public boolean tryAcquire(String email) {
    return attempts.get(email, key -> new AtomicInteger()).incrementAndGet() <= MAX_ATTEMPTS;
  }

  public void reset(String email) {
    attempts.invalidate(email);
  }
}
