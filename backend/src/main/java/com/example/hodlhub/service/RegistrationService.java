package com.example.hodlhub.service;

import com.example.hodlhub.dto.request.AuthRegistrationInput;
import com.example.hodlhub.model.EmailVerification;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.EmailVerificationRepository;
import com.example.hodlhub.repository.UserRepository;
import com.example.hodlhub.security.AttemptLimiter;
import com.example.hodlhub.util.exceptions.RecaptchaVerificationException;
import com.example.hodlhub.util.exceptions.ResourceNotFoundException;
import com.example.hodlhub.util.exceptions.TooManyAttemptsException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

@Service
@Slf4j
public class RegistrationService {
  private static final String RECAPTCHA_VERIFY_URL =
      "https://www.google.com/recaptcha/api/siteverify";

  private final RestClient restClient = RestClient.create();
  private final AttemptLimiter attemptLimiter = new AttemptLimiter();
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final EmailVerificationRepository emailVerificationRepository;
  private final EmailService emailService;
  private final String recaptchaSecret;

  public RegistrationService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      EmailVerificationRepository emailVerificationRepository,
      EmailService emailService,
      @Value("${google.recaptcha.secret}") String recaptchaSecret) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.emailVerificationRepository = emailVerificationRepository;
    this.emailService = emailService;
    this.recaptchaSecret = recaptchaSecret;
  }

  private boolean verifyRecaptchaToken(String token) {
    try {
      MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
      params.add("secret", recaptchaSecret);
      params.add("response", token);

      Map<String, Object> body =
          restClient
              .post()
              .uri(RECAPTCHA_VERIFY_URL)
              .contentType(MediaType.APPLICATION_FORM_URLENCODED)
              .body(params)
              .retrieve()
              .body(new ParameterizedTypeReference<>() {});

      boolean success = Boolean.TRUE.equals(body.get("success"));

      if (!success) {
        return false;
      }

      Double score = (Double) body.get("score");
      double threshold = 0.5;

      return score != null && score >= threshold;
    } catch (Exception e) {
      log.error("Failed to verify the reCAPTCHA token", e);
      return false;
    }
  }

  @Transactional
  public void registerUser(AuthRegistrationInput input) {
    if (!verifyRecaptchaToken(input.recaptchaToken())) {
      throw new RecaptchaVerificationException("/auth");
    }

    String encodedPassword = passwordEncoder.encode(input.password());
    String verificationCode = generateVerificationCode();
    LocalDateTime now = LocalDateTime.now();

    EmailVerification verification =
        emailVerificationRepository.findByEmail(input.email()).orElseGet(EmailVerification::new);
    verification.setEmail(input.email());
    verification.setName(input.name());
    verification.setEncodedPassword(encodedPassword);
    verification.setVerificationCode(verificationCode);
    verification.setCreatedAt(now);
    verification.setExpiresAt(now.plusHours(1));
    emailVerificationRepository.save(verification);

    emailService.sendVerificationEmail(input.email(), verificationCode);
  }

  private String generateVerificationCode() {
    SecureRandom random = new SecureRandom();
    int code = random.nextInt(900000) + 100000;
    return String.valueOf(code);
  }

  @Transactional
  public boolean verifyEmail(String email, String verificationCode) {
    if (userRepository.existsByEmail(email)) {
      return true;
    }

    EmailVerification verification =
        emailVerificationRepository
            .findByEmail(email)
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Verification record for email " + email + " not found", "/auth"));

    if (!attemptLimiter.tryAcquire(email)) throw new TooManyAttemptsException("/auth");

    if (verification.getVerificationCode().equals(verificationCode)
        && verification.getExpiresAt().isAfter(LocalDateTime.now())) {

      User user = new User();
      user.setEmail(verification.getEmail());
      user.setName(verification.getName());
      user.setPassword(verification.getEncodedPassword());

      userRepository.save(user);
      emailVerificationRepository.delete(verification);

      return true;
    }

    return false;
  }
}
