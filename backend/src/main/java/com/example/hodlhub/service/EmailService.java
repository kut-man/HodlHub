package com.example.hodlhub.service;

import com.example.hodlhub.util.exceptions.EmailSendingException;
import jakarta.mail.internet.MimeMessage;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {
  private static final String SENDER_NAME = "HodlHub";

  // For mail apps that don't show HTML. Spam filters also expect it.
  private static final String VERIFICATION_TEXT =
      """
      Confirm your email

      Enter this code in HodlHub to finish creating your account: {code}

      The code works for 1 hour. Don't share it with anyone.

      Didn't sign up for HodlHub? You can ignore this email. No account will be created.
      """;

  private final JavaMailSender mailSender;
  private final String fromEmail;
  private final String verificationHtml;

  public EmailService(JavaMailSender mailSender, @Value("${spring.mail.username}") String fromEmail)
      throws IOException {
    this.mailSender = mailSender;
    this.fromEmail = fromEmail;
    this.verificationHtml =
        new ClassPathResource("email/verification.html").getContentAsString(StandardCharsets.UTF_8);
  }

  @Async
  public void sendVerificationEmail(String toEmail, String verificationCode) {
    try {
      MimeMessage message = mailSender.createMimeMessage();
      MimeMessageHelper helper =
          new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
      helper.setFrom(fromEmail, SENDER_NAME);
      helper.setTo(toEmail);
      helper.setSubject(verificationCode + " is your HodlHub code");
      helper.setText(
          VERIFICATION_TEXT.replace("{code}", verificationCode),
          verificationHtml.replace("{code}", verificationCode));
      mailSender.send(message);
    } catch (Exception e) {
      log.error("Failed to send a verification email", e);
      throw new EmailSendingException("Failed to send verification email to: " + toEmail, "/auth");
    }
  }
}
