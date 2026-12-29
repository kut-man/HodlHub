package com.example.hodlhub.service;

import java.time.Instant;
import java.util.List;
import java.util.TreeMap;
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
  private static final String BASE_URL = "https://api.binance.com/api/v3/klines";
  private final RestClient restClient = RestClient.create();
  private final ObjectMapper objectMapper;

  private String buildUrl(String symbol, String interval, int limit) {
    return UriComponentsBuilder.fromUriString(BASE_URL)
        .queryParam("symbol", symbol)
        .queryParam("interval", interval)
        .queryParam("limit", limit)
        .build()
        .toString();
  }

  private String buildUrl(String symbol, String interval, Instant startTime, Instant endTime) {
    return UriComponentsBuilder.fromUriString(BASE_URL)
        .queryParam("symbol", symbol)
        .queryParam("interval", interval)
        .queryParam("startTime", startTime.toEpochMilli())
        .queryParam("endTime", endTime.toEpochMilli())
        .build()
        .toString();
  }

  public TreeMap<Instant, Double> fetchHistoricalPrices(String symbol, String interval, int limit) {
    String url = buildUrl(symbol, interval, limit);
    return fetchPrices(url);
  }

  public TreeMap<Instant, Double> fetchHistoricalPrices(
      String symbol, String interval, Instant startTime, Instant endTime) {
    String url = buildUrl(symbol, interval, startTime, endTime);
    return fetchPrices(url);
  }

  private TreeMap<Instant, Double> fetchPrices(String url) {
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
}
