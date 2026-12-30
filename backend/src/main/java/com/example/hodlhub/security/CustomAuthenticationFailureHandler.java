package com.example.hodlhub.security;

import com.example.hodlhub.util.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import tools.jackson.databind.ObjectMapper;

@RequiredArgsConstructor
public class CustomAuthenticationFailureHandler implements AuthenticationFailureHandler {
  private final ObjectMapper objectMapper;

  @Override
  public void onAuthenticationFailure(
      HttpServletRequest request, HttpServletResponse response, AuthenticationException exception)
      throws IOException {

    HttpStatus status =
        exception instanceof LockedException
            ? HttpStatus.TOO_MANY_REQUESTS
            : HttpStatus.UNAUTHORIZED;
    response.setStatus(status.value());
    response.setContentType("application/json");

    ApiResponse<Void> apiResponse =
        new ApiResponse<>(status, exception.getMessage(), request.getRequestURI());

    PrintWriter out = response.getWriter();
    out.print(objectMapper.writeValueAsString(apiResponse));
    out.flush();
  }
}
