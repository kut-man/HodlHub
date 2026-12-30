package com.example.hodlhub.service;

import com.example.hodlhub.util.exceptions.EmailSendingException;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {
  private static final String VERIFICATION_EMAIL =
      """
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: sans-serif; line-height: 1.6; color: #333; }
            h1 { color: #09090b; font-size: 22px; }
            strong { background-color: #eef3fc; color: #2f57ad; padding: 5px 8px; border-radius: 3px; }
            p { margin-bottom: 15px; }
            .footer { margin-top: 20px; font-size: 0.8em; color: #777; }
          </style>
        </head>
        <body>
          <img src="https://hodl-hub.vercel.app/email-logo.png" alt="HodlHub" width="177" height="45">
          <h1>Welcome to HodlHub!</h1>
          <p>Thank you for registering. Please verify your email address by entering this verification code: <strong>{code}</strong></p>
          <p>This code will expire in 1 hour.</p>
          <p>Once your account is verified, you'll have full access to your account features.</p>
          <p>Didn’t request this email?</p>
          <p>Your address may have been entered by mistake. Simply ignore this email, and nothing further will happen.</p>
          <p class="footer">This is an automatically generated email. Please do not reply.</p>
        </body>
      </html>
      """;

  private final JavaMailSender mailSender;
  private final String fromEmail;

  public EmailService(
      JavaMailSender mailSender, @Value("${spring.mail.username}") String fromEmail) {
    this.mailSender = mailSender;
    this.fromEmail = fromEmail;
  }

  @Async
  public void sendVerificationEmail(String toEmail, String verificationCode) {
    try {
      MimeMessage message = mailSender.createMimeMessage();
      MimeMessageHelper helper = new MimeMessageHelper(message, true);
      helper.setFrom(fromEmail);
      helper.setTo(toEmail);
      helper.setSubject("HodlHub Email Verification");
      helper.setText(VERIFICATION_EMAIL.replace("{code}", verificationCode), true);
      mailSender.send(message);
    } catch (Exception e) {
      log.error("Failed to send a verification email", e);
      throw new EmailSendingException("Failed to send verification email to: " + toEmail, "/auth");
    }
  }
}
