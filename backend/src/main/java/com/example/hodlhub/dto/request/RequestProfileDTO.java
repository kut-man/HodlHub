package com.example.hodlhub.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RequestProfileDTO {
  @NotBlank(message = "Name is missing!")
  @Size(min = 2, max = 100, message = "Invalid Name!")
  private String name;

  private String avatar;

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getAvatar() {
    return avatar;
  }

  public void setAvatar(String avatar) {
    this.avatar = avatar;
  }
}
