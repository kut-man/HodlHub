package com.example.hodlhub.controller;

import com.example.hodlhub.dto.request.UserInput;
import com.example.hodlhub.dto.response.UserResponse;
import com.example.hodlhub.model.User;
import com.example.hodlhub.security.UserPrincipal;
import com.example.hodlhub.service.UserService;
import com.example.hodlhub.util.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/user")
public class UserController {

  private final UserService userService;

  public UserController(UserService userService) {
    this.userService = userService;
  }

  @GetMapping
  public ResponseEntity<ApiResponse<UserResponse>> getUser(
      @AuthenticationPrincipal UserPrincipal principal) {
    UserResponse user = UserResponse.from(userService.getUser(principal.getUsername()));

    HttpStatus status = HttpStatus.OK;
    ApiResponse<UserResponse> response = new ApiResponse<>(status, user, "/user");

    return new ResponseEntity<>(response, status);
  }

  @PutMapping
  public ResponseEntity<ApiResponse<Void>> updateUser(
      @RequestBody @Valid UserInput input,
      BindingResult bindingResult,
      @AuthenticationPrincipal UserPrincipal principal) {
    if (bindingResult.hasErrors()) {
      HttpStatus status = HttpStatus.BAD_REQUEST;
      ApiResponse<Void> response = new ApiResponse<>(status, bindingResult, "/user");
      return new ResponseEntity<>(response, status);
    }

    User user = userService.getUser(principal.getUsername());
    user.setName(input.name());
    user.setAvatar(input.avatar());
    userService.update(user);

    HttpStatus status = HttpStatus.OK;
    ApiResponse<Void> response = new ApiResponse<>(status, "Profile edited successfully", "/user");

    return new ResponseEntity<>(response, status);
  }
}
