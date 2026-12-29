package com.example.hodlhub.config;

import java.math.BigDecimal;
import org.springframework.boot.jackson.JacksonComponent;
import tools.jackson.core.JsonGenerator;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.ValueSerializer;

/** Sends exact numbers as text, because a browser rounds JSON numbers to about 16 digits. */
@JacksonComponent
public class ExactNumberSerializer extends ValueSerializer<BigDecimal> {

  @Override
  public void serialize(BigDecimal value, JsonGenerator generator, SerializationContext context) {
    generator.writeString(value.toPlainString());
  }
}
