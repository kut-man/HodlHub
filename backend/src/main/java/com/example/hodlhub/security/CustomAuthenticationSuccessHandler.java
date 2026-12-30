package com.example.hodlhub.security;

import com.example.hodlhub.util.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import tools.jackson.databind.ObjectMapper;

@RequiredArgsConstructor
public class CustomAuthenticationSuccessHandler implements AuthenticationSuccessHandler {
  private final ObjectMapper objectMapper;
  private final AttemptLimiter attemptLimiter;

  @Override
  public void onAuthenticationSuccess(
      HttpServletRequest request, HttpServletResponse response, Authentication authentication)
      throws IOException {

    attemptLimiter.reset(authentication.getName());

    response.setStatus(HttpServletResponse.SC_OK);
    response.setContentType("application/json");

    ApiResponse<String> apiResponse =
        new ApiResponse<>(HttpStatus.OK, "Login successful", request.getRequestURI());

    PrintWriter out = response.getWriter();
    out.print(objectMapper.writeValueAsString(apiResponse));
    out.flush();
  }
}
