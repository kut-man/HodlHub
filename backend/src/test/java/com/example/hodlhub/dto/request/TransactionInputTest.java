package com.example.hodlhub.dto.request;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import org.junit.jupiter.api.Test;

class TransactionInputTest {

  private final Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

  @Test
  void amount_BillionsOfCheapCoin_IsAccepted() {
    assertThat(validator.validate(purchase("3300000000"))).isEmpty();
  }

  @Test
  void amount_HugeExponent_IsRefused() {
    assertThat(validator.validate(purchase("1e999999999"))).hasSize(1);
  }

  @Test
  void date_Missing_IsRefused() {
    assertThat(validator.validate(purchase("1", null))).hasSize(1);
  }

  @Test
  void date_Tomorrow_IsRefused() {
    assertThat(validator.validate(purchase("1", OffsetDateTime.now().plusDays(1)))).hasSize(1);
  }

  @Test
  void date_FromClockSlightlyAhead_IsAccepted() {
    assertThat(validator.validate(purchase("1", OffsetDateTime.now().plusMinutes(1)))).isEmpty();
  }

  private static TransactionInput purchase(String amount) {
    return purchase(amount, OffsetDateTime.now());
  }

  private static TransactionInput purchase(String amount, OffsetDateTime date) {
    return new TransactionInput(
        "buy", new BigDecimal(amount), "SHIB", "USD", new BigDecimal("0.00000303"), null, 1, date);
  }
}
