package com.example.hodlhub.service;

import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.Optional;
import java.util.Set;
import java.util.TreeMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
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

/**
 * Speaks to Binance. Only this class knows how Binance names coins, and that it prices them in
 * USDT: BTC is "BTCUSDT". It turns all prices into USD with the price of USDT.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BinanceApiClient {
  private static final String QUOTE_CURRENCY = "USDT";
  private static final String QUOTE_CURRENCY_SYMBOL = "USDTUSD";
  private static final int MAX_SYMBOLS = 100;
  private static final int MAX_CANDLES = 1000;
  private static final int MAX_PARALLEL_REQUESTS = 10;
  private static final Duration DEFAULT_PAUSE = Duration.ofSeconds(10);

  private final RestClient binanceRestClient;
  private volatile Instant pausedUntil = Instant.MIN;
  private volatile NavigableMap<Instant, Double> dailyQuotePrices = new TreeMap<>();

  /**
   * The prices of all coins on Binance. A coin that no longer trades keeps its last price. We ask
   * for all of them, because asking for a list fails if one of its coins is unknown.
   */
  public Map<String, Double> fetchPrices() {
    List<Price> prices =
        get(uri -> uri.path("/ticker/price").build(), new ParameterizedTypeReference<>() {});
    double quotePrice =
        prices.stream()
            .filter(price -> price.symbol().equals(QUOTE_CURRENCY_SYMBOL))
            .findFirst()
            .map(Price::price)
            .orElseThrow(PricesUnavailableException::new);
    Map<String, Double> pricesByTicker =
        prices.stream()
            .filter(price -> price.symbol().endsWith(QUOTE_CURRENCY))
            .collect(
                Collectors.toMap(
                    price -> toTicker(price.symbol()), price -> price.price() * quotePrice));
    pricesByTicker.put(QUOTE_CURRENCY, quotePrice);
    return pricesByTicker;
  }

  /** The change in percent over a window that ends now, such as "1h" or "7d". */
  public Map<String, Double> fetchPriceChanges(Collection<String> tickers, String window) {
    if (tickers.isEmpty()) return Map.of();

    Set<String> symbols =
        tickers.stream().map(BinanceApiClient::toSymbol).collect(Collectors.toSet());
    symbols.add(QUOTE_CURRENCY_SYMBOL);
    Map<String, Double> changes = new HashMap<>();
    List<String> remaining = List.copyOf(symbols);
    while (!remaining.isEmpty()) {
      int size = Math.min(MAX_SYMBOLS, remaining.size());
      fetchChanges(remaining.subList(0, size), window)
          .forEach(change -> changes.put(change.symbol(), change.priceChangePercent()));
      remaining = remaining.subList(size, remaining.size());
    }

    double quoteChange = changes.getOrDefault(QUOTE_CURRENCY_SYMBOL, 0.0);
    return tickers.stream()
        .filter(ticker -> changes.containsKey(toSymbol(ticker)))
        .collect(
            Collectors.toMap(
                Function.identity(),
                ticker ->
                    ticker.equals(QUOTE_CURRENCY)
                        ? quoteChange
                        : ((1 + changes.get(toSymbol(ticker)) / 100) * (1 + quoteChange / 100) - 1)
                            * 100));
  }

  private List<PriceChange> fetchChanges(List<String> symbols, String window) {
    String list =
        symbols.stream()
            .map(symbol -> "\"" + symbol + "\"")
            .collect(Collectors.joining(",", "[", "]"));
    return get(
        uri ->
            uri.path("/ticker")
                .queryParam("windowSize", window)
                .queryParam("symbols", "{symbols}")
                .build(list),
        new ParameterizedTypeReference<>() {});
  }

  /**
   * The history of each coin. Binance gives the history of one coin per request, so we send several
   * at once.
   */
  public Map<String, NavigableMap<Instant, Double>> fetchHistoricalPrices(
      Set<String> tickers, String interval, Instant startTime, Instant endTime) {
    try (ExecutorService executor =
        Executors.newFixedThreadPool(MAX_PARALLEL_REQUESTS, Thread.ofVirtual().factory())) {
      Future<NavigableMap<Instant, Double>> quoteRequest =
          executor.submit(() -> fetchCandles(QUOTE_CURRENCY_SYMBOL, interval, startTime, endTime));
      Map<String, Future<NavigableMap<Instant, Double>>> requests =
          tickers.stream()
              .filter(ticker -> !ticker.equals(QUOTE_CURRENCY))
              .collect(
                  Collectors.toMap(
                      Function.identity(),
                      ticker ->
                          executor.submit(
                              () -> fetchCandles(toSymbol(ticker), interval, startTime, endTime))));

      NavigableMap<Instant, Double> quotePrices = quoteRequest.get();
      Map<String, NavigableMap<Instant, Double>> prices = new HashMap<>();
      for (Map.Entry<String, Future<NavigableMap<Instant, Double>>> request : requests.entrySet()) {
        NavigableMap<Instant, Double> candles = request.getValue().get();
        candles.replaceAll((time, price) -> price * getQuotePrice(quotePrices, time));
        prices.put(request.getKey(), candles);
      }
      if (tickers.contains(QUOTE_CURRENCY)) {
        quotePrices.putIfAbsent(startTime, 1.0);
        prices.put(QUOTE_CURRENCY, quotePrices);
      }
      return prices;
    } catch (ExecutionException e) {
      if (e.getCause() instanceof PricesUnavailableException unavailable) throw unavailable;
      throw new IllegalStateException(e.getCause());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new PricesUnavailableException();
    }
  }

  /** The price at a moment in the past. Empty if the coin wasn't on Binance yet. */
  public Optional<Double> fetchPriceAt(String ticker, Instant time) {
    double quotePrice = getQuotePrice(getDailyQuotePrices(time), time);
    if (ticker.equals(QUOTE_CURRENCY)) return Optional.of(quotePrice);

    Instant minute = time.truncatedTo(ChronoUnit.MINUTES);
    return fetchCandles(toSymbol(ticker), "1m", minute, minute.plusSeconds(59)).values().stream()
        .findFirst()
        .map(price -> price * quotePrice);
  }

  // A price per day is exact enough for USDT, and one request covers all days.
  private NavigableMap<Instant, Double> getDailyQuotePrices(Instant time) {
    if (dailyQuotePrices.isEmpty()
        || dailyQuotePrices.lastKey().isBefore(time.truncatedTo(ChronoUnit.DAYS))) {
      Instant now = Instant.now();
      dailyQuotePrices =
          fetchCandles(
              QUOTE_CURRENCY_SYMBOL, "1d", now.minus(MAX_CANDLES - 1, ChronoUnit.DAYS), now);
    }
    return dailyQuotePrices;
  }

  // Binance has traded USDT for USD only since November 2025. Before, we count it as a dollar.
  private static double getQuotePrice(NavigableMap<Instant, Double> prices, Instant time) {
    Map.Entry<Instant, Double> price = prices.floorEntry(time);
    return price == null ? 1 : price.getValue();
  }

  private NavigableMap<Instant, Double> fetchCandles(
      String symbol, String interval, Instant startTime, Instant endTime) {
    List<List<Object>> candles =
        get(
            uri ->
                uri.path("/klines")
                    .queryParam("symbol", symbol)
                    .queryParam("interval", interval)
                    .queryParam("startTime", startTime.toEpochMilli())
                    .queryParam("endTime", endTime.toEpochMilli())
                    .queryParam("limit", MAX_CANDLES)
                    .build(),
            new ParameterizedTypeReference<>() {});

    NavigableMap<Instant, Double> prices = new TreeMap<>();
    for (List<Object> candle : candles) {
      Instant openTime = Instant.ofEpochMilli(((Number) candle.get(0)).longValue());
      double closePrice = Double.parseDouble(candle.get(4).toString());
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
    return ticker.equals(QUOTE_CURRENCY) ? QUOTE_CURRENCY_SYMBOL : ticker + QUOTE_CURRENCY;
  }

  private static String toTicker(String symbol) {
    return symbol.substring(0, symbol.length() - QUOTE_CURRENCY.length());
  }

  private record Price(String symbol, double price) {}

  private record PriceChange(String symbol, double priceChangePercent) {}
}
