package com.example.hodlhub.security;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

/** Runs before Spring checks the password, and stops the login after too many attempts. */
@RequiredArgsConstructor
public class LoginAttemptProvider implements AuthenticationProvider {
  private final AttemptLimiter attemptLimiter;

  @Override
  public Authentication authenticate(Authentication authentication) {
    if (!attemptLimiter.tryAcquire(authentication.getName())) {
      throw new LockedException(AttemptLimiter.MESSAGE);
    }
    return null; // Leaves the decision to the password check.
  }

  @Override
  public boolean supports(Class<?> authentication) {
    return UsernamePasswordAuthenticationToken.class.isAssignableFrom(authentication);
  }
}
