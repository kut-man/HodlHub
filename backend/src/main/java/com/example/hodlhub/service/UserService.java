package com.example.hodlhub.service;

import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

  private final UserRepository userRepository;

  public User getUser(String email) {
    return userRepository.findByEmail(email).orElse(null);
  }

  public void update(User user) {
    userRepository.save(user);
  }
}
