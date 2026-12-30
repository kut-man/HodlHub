package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.verify;

import jakarta.mail.internet.MimeMessage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mail.javamail.JavaMailSenderImpl;

class EmailServiceTest {

  @Test
  void sendVerificationEmail_Code_IsInSubjectTextAndHtml() throws Exception {
    JavaMailSenderImpl mailSender = spy(new JavaMailSenderImpl());
    doNothing().when(mailSender).send(any(MimeMessage.class));

    new EmailService(mailSender, "hodlhub@example.com")
        .sendVerificationEmail("user@example.com", "482913");

    ArgumentCaptor<MimeMessage> message = ArgumentCaptor.forClass(MimeMessage.class);
    verify(mailSender).send(message.capture());
    ByteArrayOutputStream content = new ByteArrayOutputStream();
    message.getValue().writeTo(content);

    assertThat(message.getValue().getSubject()).isEqualTo("482913 is your HodlHub code");
    assertThat(message.getValue().getFrom()[0]).hasToString("HodlHub <hodlhub@example.com>");
    assertThat(content.toString(StandardCharsets.UTF_8))
        .contains("finish creating your account: 482913", ">482913</td>")
        .doesNotContain("{code}");
  }
}
