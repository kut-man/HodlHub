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
  void fetchPrices_AllSymbols_KeepsDollarPricesByTicker() {
    binance
        .expect(requestTo("https://binance.test/ticker/price"))
        .andRespond(
            withSuccess(
                """
                [{"symbol": "SHIBUSDT", "price": "0.00000306"}, {"symbol": "ETHBTC", "price": "0.03"}]
                """,
                MediaType.APPLICATION_JSON));

    assertThat(client.fetchPrices())
        .containsOnly(Map.entry("SHIB", 0.00000306), Map.entry("USDT", 1.0));
  }

  @Test
  void fetchPriceChanges_Window_ReturnsChangesByTicker() {
    binance
        .expect(queryParam("windowSize", "7d"))
        .andExpect(queryParam("symbols", "%5B%22BTCUSDT%22%5D"))
        .andRespond(
            withSuccess(
                """
                [{"symbol": "BTCUSDT", "priceChangePercent": "-1.5", "lastPrice": "48000"}]
                """,
                MediaType.APPLICATION_JSON));

    assertThat(client.fetchPriceChanges(List.of("BTC", "USDT"), "7d")).containsEntry("BTC", -1.5);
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
  void fetchHistoricalPrices_Candle_ReturnsClosePriceByOpenTime() {
    binance
        .expect(queryParam("symbol", "BTCUSDT"))
        .andRespond(
            withSuccess(
                """
                [[1767225600000, "1", "4", "1", "3.5", "9"]]
                """,
                MediaType.APPLICATION_JSON));

    assertThat(client.fetchHistoricalPrices("BTC", "1d", Instant.EPOCH, Instant.now()))
        .containsEntry(Instant.parse("2026-01-01T00:00:00Z"), 3.5);
  }

  @Test
  void fetchHistoricalPrices_Usdt_IsOneWithoutAskingBinance() {
    assertThat(client.fetchHistoricalPrices("USDT", "1d", Instant.EPOCH, Instant.now()))
        .containsOnly(Map.entry(Instant.EPOCH, 1.0));
  }
}
