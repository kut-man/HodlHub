package com.example.hodlhub.dto.request;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.math.BigDecimal;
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

  private static TransactionInput purchase(String amount) {
    return new TransactionInput(
        "buy", new BigDecimal(amount), "SHIB", new BigDecimal("0.00000303"), 1, null);
  }
}
