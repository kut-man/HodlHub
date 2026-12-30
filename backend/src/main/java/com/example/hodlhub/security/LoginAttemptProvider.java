package com.example.hodlhub.security;

import com.example.hodlhub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

/** Runs before Spring checks the password, and stops the login after too many attempts. */
@RequiredArgsConstructor
public class LoginAttemptProvider implements AuthenticationProvider {
  private final AttemptLimiter attemptLimiter;
  private final UserRepository userRepository;

  @Override
  public Authentication authenticate(Authentication authentication) {
    String email = authentication.getName();
    // Made-up emails are not counted, or they could fill the memory.
    if (userRepository.existsByEmail(email) && !attemptLimiter.tryAcquire(email)) {
      throw new LockedException(AttemptLimiter.MESSAGE);
    }
    return null; // Leaves the decision to the password check.
  }

  @Override
  public boolean supports(Class<?> authentication) {
    return UsernamePasswordAuthenticationToken.class.isAssignableFrom(authentication);
  }
}
