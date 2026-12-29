package com.example.hodlhub.service;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Service
@RequiredArgsConstructor
@Slf4j
public class BinanceApiClient {
  private static final String BASE_URL = "https://api.binance.com/api/v3";
  private final RestClient restClient = RestClient.create();
  private final ObjectMapper objectMapper;

  public Map<String, Double> fetchPrices(List<String> symbols) {
    return fetchTickers("/ticker/price?symbols=", symbols, "price");
  }

  /** The change in percent between now and exactly one window ago, such as "1h" or "7d". */
  public Map<String, Double> fetchPriceChanges(List<String> symbols, String window) {
    return fetchTickers(
        "/ticker?windowSize=" + window + "&symbols=", symbols, "priceChangePercent");
  }

  public TreeMap<Instant, Double> fetchHistoricalPrices(
      String symbol, String interval, Instant startTime, Instant endTime) {
    String url =
        UriComponentsBuilder.fromUriString(BASE_URL + "/klines")
            .queryParam("symbol", symbol)
            .queryParam("interval", interval)
            .queryParam("startTime", startTime.toEpochMilli())
            .queryParam("endTime", endTime.toEpochMilli())
            .build()
            .toString();
    try {
      String response = restClient.get().uri(url).retrieve().body(String.class);
      List<List<Object>> klineData = objectMapper.readValue(response, new TypeReference<>() {});
      TreeMap<Instant, Double> priceMap = new TreeMap<>();

      for (List<Object> kline : klineData) {
        Instant openTime = Instant.ofEpochMilli(Long.parseLong(kline.get(0).toString()));
        double closePrice = Double.parseDouble(kline.get(4).toString());
        priceMap.put(openTime, closePrice);
      }

      return priceMap;
    } catch (Exception e) {
      log.error("Failed to fetch price history from {}", url, e);
      return new TreeMap<>();
    }
  }

  private Map<String, Double> fetchTickers(String path, List<String> symbols, String field) {
    if (symbols.isEmpty()) return Collections.emptyMap();

    String url =
        BASE_URL
            + path
            + symbols.stream()
                .map(symbol -> "\"" + symbol + "\"")
                .collect(Collectors.joining(",", "[", "]"));
    try {
      String response = restClient.get().uri(url).retrieve().body(String.class);
      List<Map<String, Object>> tickers =
          objectMapper.readValue(response, new TypeReference<>() {});
      return tickers.stream()
          .collect(
              Collectors.toMap(
                  ticker -> ticker.get("symbol").toString(),
                  ticker -> Double.valueOf(ticker.get(field).toString())));
    } catch (Exception e) {
      log.error("Failed to fetch prices from {}", url, e);
      return Collections.emptyMap();
    }
  }
}
