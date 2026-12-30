package com.example.hodlhub.service;

import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriBuilder;

/** Speaks to Binance. Only this class knows how Binance names coins: BTC is "BTCUSDT". */
@Service
@RequiredArgsConstructor
@Slf4j
public class BinanceApiClient {
  // Prices are in USDT, which we show as dollars. So USDT itself is always worth 1.
  private static final String QUOTE_CURRENCY = "USDT";
  private static final Duration DEFAULT_PAUSE = Duration.ofSeconds(10);

  private final RestClient binanceRestClient;
  private volatile Instant pausedUntil = Instant.MIN;

  /**
   * The prices of all coins on Binance. A coin that no longer trades keeps its last price. We ask
   * for all of them, because asking for a list fails if one of its coins is unknown.
   */
  public Map<String, Double> fetchPrices() {
    List<Price> prices =
        get(uri -> uri.path("/ticker/price").build(), new ParameterizedTypeReference<>() {});
    Map<String, Double> pricesByTicker =
        prices.stream()
            .filter(price -> price.symbol().endsWith(QUOTE_CURRENCY))
            .collect(Collectors.toMap(price -> toTicker(price.symbol()), Price::price));
    pricesByTicker.put(QUOTE_CURRENCY, 1.0);
    return pricesByTicker;
  }

  /** The change in percent over a window that ends now, such as "1h" or "7d". USDT has none. */
  public Map<String, Double> fetchPriceChanges(Collection<String> tickers, String window) {
    List<String> tradedTickers =
        tickers.stream().filter(ticker -> !ticker.equals(QUOTE_CURRENCY)).toList();
    if (tradedTickers.isEmpty()) return Map.of();

    String symbols =
        tradedTickers.stream()
            .map(ticker -> "\"" + toSymbol(ticker) + "\"")
            .collect(Collectors.joining(",", "[", "]"));
    List<PriceChange> changes =
        get(
            uri ->
                uri.path("/ticker")
                    .queryParam("windowSize", window)
                    .queryParam("symbols", "{symbols}")
                    .build(symbols),
            new ParameterizedTypeReference<>() {});
    return changes.stream()
        .collect(
            Collectors.toMap(change -> toTicker(change.symbol()), PriceChange::priceChangePercent));
  }

  public TreeMap<Instant, Double> fetchHistoricalPrices(
      String ticker, String interval, Instant startTime, Instant endTime) {
    if (ticker.equals(QUOTE_CURRENCY)) return new TreeMap<>(Map.of(startTime, 1.0));

    List<List<Object>> klines =
        get(
            uri ->
                uri.path("/klines")
                    .queryParam("symbol", toSymbol(ticker))
                    .queryParam("interval", interval)
                    .queryParam("startTime", startTime.toEpochMilli())
                    .queryParam("endTime", endTime.toEpochMilli())
                    .build(),
            new ParameterizedTypeReference<>() {});

    TreeMap<Instant, Double> prices = new TreeMap<>();
    for (List<Object> kline : klines) {
      Instant openTime = Instant.ofEpochMilli(((Number) kline.get(0)).longValue());
      double closePrice = Double.parseDouble(kline.get(4).toString());
      prices.put(openTime, closePrice);
    }
    return prices;
  }

  private <T> T get(Function<UriBuilder, URI> uri, ParameterizedTypeReference<T> type) {
    if (Instant.now().isBefore(pausedUntil)) throw new PricesUnavailableException();

    try {
      return binanceRestClient.get().uri(uri).retrieve().body(type);
    } catch (RestClientException e) {
      Duration pause = getPause(e);
      pause(pause);
      log.error("Binance request failed, pausing for {}", pause, e);
      throw new PricesUnavailableException();
    }
  }

  // Binance bans servers that keep asking after it told them to wait, so a wait never gets shorter.
  private synchronized void pause(Duration duration) {
    Instant until = Instant.now().plus(duration);
    if (until.isAfter(pausedUntil)) pausedUntil = until;
  }

  private static Duration getPause(RestClientException e) {
    if (e instanceof RestClientResponseException response
        && response.getResponseHeaders() != null) {
      String seconds = response.getResponseHeaders().getFirst(HttpHeaders.RETRY_AFTER);
      if (seconds != null && seconds.matches("\\d{1,9}")) {
        return Duration.ofSeconds(Long.parseLong(seconds));
      }
    }
    return DEFAULT_PAUSE;
  }

  private static String toSymbol(String ticker) {
    return ticker + QUOTE_CURRENCY;
  }

  private static String toTicker(String symbol) {
    return symbol.substring(0, symbol.length() - QUOTE_CURRENCY.length());
  }

  private record Price(String symbol, double price) {}

  private record PriceChange(String symbol, double priceChangePercent) {}
}
