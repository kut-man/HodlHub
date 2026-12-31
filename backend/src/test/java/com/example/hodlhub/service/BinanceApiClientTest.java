package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.queryParam;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class BinanceApiClientTest {
  private final RestClient.Builder builder = RestClient.builder().baseUrl("https://binance.test");
  private final MockRestServiceServer binance = MockRestServiceServer.bindTo(builder).build();
  private final BinanceApiClient client = new BinanceApiClient(builder.build());

  @Test
  void fetchPrices_AllSymbols_ReturnsUsdPricesByTicker() {
    binance
        .expect(requestTo("https://binance.test/ticker/price"))
        .andRespond(
            withSuccess(
                """
                [
                  {"symbol": "BTCUSDT", "price": "50000"},
                  {"symbol": "ETHBTC", "price": "0.03"},
                  {"symbol": "USDTUSD", "price": "0.5"}
                ]
                """,
                MediaType.APPLICATION_JSON));

    assertThat(client.fetchPrices())
        .containsOnly(Map.entry("BTC", 25000.0), Map.entry("USDT", 0.5));
  }

  @Test
  void fetchPriceChanges_Window_IncludesTheChangeOfUsdt() {
    binance
        .expect(queryParam("windowSize", "7d"))
        .andRespond(
            withSuccess(
                """
                [
                  {"symbol": "BTCUSDT", "priceChangePercent": "100"},
                  {"symbol": "USDTUSD", "priceChangePercent": "-50"}
                ]
                """,
                MediaType.APPLICATION_JSON));

    assertThat(client.fetchPriceChanges(List.of("BTC", "USDT"), "7d"))
        .containsOnly(Map.entry("BTC", 0.0), Map.entry("USDT", -50.0));
  }

  @Test
  void fetchPrices_AfterRateLimit_DoesNotAskAgain() {
    binance
        .expect(requestTo("https://binance.test/ticker/price"))
        .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS).header("Retry-After", "60"));

    assertThatThrownBy(client::fetchPrices).isInstanceOf(PricesUnavailableException.class);
    assertThatThrownBy(client::fetchPrices).isInstanceOf(PricesUnavailableException.class);
    binance.verify();
  }

  @Test
  void fetchPrices_FailsWhileBinanceAsksForLongerPause_KeepsLongerPause() {
    binance
        .expect(requestTo("https://binance.test/ticker/price"))
        .andRespond(request -> {
          assertThatThrownBy(() -> client.fetchPriceChanges(List.of("BTC"), "1h"))
              .isInstanceOf(PricesUnavailableException.class);
          return withServerError().createResponse(request);
        });
    binance
        .expect(queryParam("windowSize", "1h"))
        .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS).header("Retry-After", "600"));

    assertThatThrownBy(client::fetchPrices).isInstanceOf(PricesUnavailableException.class);

    assertThat((Instant) ReflectionTestUtils.getField(client, "pausedUntil"))
        .isAfter(Instant.now().plusSeconds(500));
  }

  @Test
  void fetchHistoricalPrices_BeforeUsdtHadPrice_CountsItAsDollar() {
    MockRestServiceServer server =
        MockRestServiceServer.bindTo(builder).ignoreExpectOrder(true).build();
    BinanceApiClient historyClient = new BinanceApiClient(builder.build());
    server
        .expect(queryParam("symbol", "BTCUSDT"))
        .andRespond(
            withSuccess(
                """
                [[1767225600000, "1", "4", "1", "10"], [1767312000000, "1", "4", "1", "20"]]
                """,
                MediaType.APPLICATION_JSON));
    server
        .expect(queryParam("symbol", "USDTUSD"))
        .andRespond(
            withSuccess(
                """
                [[1767312000000, "1", "1", "1", "0.5"]]
                """,
                MediaType.APPLICATION_JSON));

    Map<String, NavigableMap<Instant, Double>> prices =
        historyClient.fetchHistoricalPrices(
            Set.of("BTC", "USDT"), "1d", Instant.EPOCH, Instant.now());

    Instant day1 = Instant.parse("2026-01-01T00:00:00Z");
    Instant day2 = Instant.parse("2026-01-02T00:00:00Z");
    assertThat(prices.get("BTC")).containsOnly(Map.entry(day1, 10.0), Map.entry(day2, 10.0));
    assertThat(prices.get("USDT"))
        .containsOnly(Map.entry(Instant.EPOCH, 1.0), Map.entry(day2, 0.5));
  }
}
