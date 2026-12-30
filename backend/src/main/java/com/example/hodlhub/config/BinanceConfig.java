package com.example.hodlhub.config;

import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class BinanceConfig {
  // Binance's address for public market data. It needs no key and can't trade.
  private static final String BASE_URL = "https://data-api.binance.vision/api/v3";

  @Bean
  public RestClient binanceRestClient() {
    JdkClientHttpRequestFactory requestFactory =
        new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build());
    requestFactory.setReadTimeout(Duration.ofSeconds(10));
    return RestClient.builder().baseUrl(BASE_URL).requestFactory(requestFactory).build();
  }
}
