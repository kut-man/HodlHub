package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.EmailVerification;
import com.example.hodlhub.repository.EmailVerificationRepository;
import com.example.hodlhub.repository.UserRepository;
import com.example.hodlhub.util.exceptions.TooManyAttemptsException;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class RegistrationServiceTest {

  private static final String EMAIL = "test@example.com";

  private final EmailVerificationRepository emailVerificationRepository = mock();
  private final RegistrationService service =
      new RegistrationService(
          mock(UserRepository.class), null, emailVerificationRepository, null, null);

  @Test
  void verifyEmail_AfterFiveWrongCodes_RefusesRightCode() {
    EmailVerification verification = new EmailVerification();
    verification.setVerificationCode("123456");
    verification.setExpiresAt(LocalDateTime.now().plusHours(1));
    when(emailVerificationRepository.findByEmail(EMAIL)).thenReturn(Optional.of(verification));

    for (int i = 0; i < 5; i++) {
      assertThat(service.verifyEmail(EMAIL, "000000")).isFalse();
    }

    assertThatThrownBy(() -> service.verifyEmail(EMAIL, "123456"))
        .isInstanceOf(TooManyAttemptsException.class);
  }
}
