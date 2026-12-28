package com.example.hodlhub.dto.response;

import com.example.hodlhub.model.User;

public record UserResponse(String name, String email, String avatar) {

  public static UserResponse from(User user) {
    return new UserResponse(user.getName(), user.getEmail(), user.getAvatar());
  }
}
