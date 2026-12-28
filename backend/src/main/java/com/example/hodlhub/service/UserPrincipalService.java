package com.example.hodlhub.service;

import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.UserRepository;
import com.example.hodlhub.security.UserPrincipal;
import java.util.Optional;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class UserPrincipalService implements UserDetailsService {

  private final UserRepository userRepository;

  public UserPrincipalService(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Override
  public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
    Optional<User> user = userRepository.findByEmail(email);
    if (user.isEmpty()) {
      throw new UsernameNotFoundException("User Not Found!");
    }
    return new UserPrincipal(user.get());
  }
}
