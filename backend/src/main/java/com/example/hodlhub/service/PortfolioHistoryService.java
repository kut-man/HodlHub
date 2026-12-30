package com.example.hodlhub.service;

import com.example.hodlhub.dto.response.PortfolioHistoryPoint;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PortfolioHistoryService {
  private static final Map<String, Duration> INTERVAL_MAP = new HashMap<>();
  private static final int MAX_DATA_POINTS = 300;

  static {
    INTERVAL_MAP.put("1m", Duration.ofMinutes(1));
    INTERVAL_MAP.put("3m", Duration.ofMinutes(3));
    INTERVAL_MAP.put("5m", Duration.ofMinutes(5));
    INTERVAL_MAP.put("15m", Duration.ofMinutes(15));
    INTERVAL_MAP.put("30m", Duration.ofMinutes(30));

    INTERVAL_MAP.put("1h", Duration.ofHours(1));
    INTERVAL_MAP.put("2h", Duration.ofHours(2));
    INTERVAL_MAP.put("4h", Duration.ofHours(4));
    INTERVAL_MAP.put("6h", Duration.ofHours(6));
    INTERVAL_MAP.put("8h", Duration.ofHours(8));
    INTERVAL_MAP.put("12h", Duration.ofHours(12));

    INTERVAL_MAP.put("1d", Duration.ofDays(1));
    INTERVAL_MAP.put("3d", Duration.ofDays(3));

    INTERVAL_MAP.put("1w", Duration.ofDays(7));
  }

  private final TransactionRepository transactionRepository;
  private final UserService userService;
  private final PortfolioService portfolioService;
  private final CoinPriceService coinPriceService;
  private final BinanceApiClient binanceApiClient;

  public List<PortfolioHistoryPoint> getPortfolioHistory(
      int portfolioId, String email, String interval) {
    if (!INTERVAL_MAP.containsKey(interval)) {
      throw new IllegalArgumentException("Invalid interval: " + interval);
    }

    User user = userService.getUser(email);

    Portfolio portfolio =
        portfolioService
            .getByIdAndUserId(portfolioId, user.getId())
            .orElseThrow(() -> new PortfolioNotExistsException("/portfolio"));

    List<Transaction> transactions =
        transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(portfolio.getId());
    if (transactions.isEmpty()) {
      return Collections.emptyList();
    }

    Set<String> uniqueCoins =
        transactions.stream().map(t -> t.getCoin().getTicker()).collect(Collectors.toSet());
    uniqueCoins.retainAll(coinPriceService.getPrices().keySet());

    Instant endDate = Instant.now();

    Duration step = INTERVAL_MAP.get(interval);
    Instant startDate = endDate.minus(step.multipliedBy(MAX_DATA_POINTS));

    Map<String, TreeMap<Instant, Double>> historicalPrices = new HashMap<>();
    for (String coin : uniqueCoins) {
      historicalPrices.put(
          coin, binanceApiClient.fetchHistoricalPrices(coin, interval, startDate, endDate));
    }

    List<PortfolioHistoryPoint> history = new ArrayList<>();
    Instant currentDate = startDate;

    while (!currentDate.isAfter(endDate)) {
      double portfolioValue =
          calculatePortfolioValueForDate(currentDate, transactions, historicalPrices);

      history.add(new PortfolioHistoryPoint(currentDate, portfolioValue));
      currentDate = currentDate.plus(step);
    }

    return history;
  }

  private double calculatePortfolioValueForDate(
      Instant date,
      List<Transaction> transactions,
      Map<String, TreeMap<Instant, Double>> historicalPrices) {

    List<Transaction> relevantTransactions =
        transactions.stream().filter(t -> !t.getDate().toInstant().isAfter(date)).toList();

    Map<String, Double> holdings = new HashMap<>();
    for (Transaction t : relevantTransactions) {
      String coin = t.getCoin().getTicker();
      double amount = t.getAmount().doubleValue();

      switch (t.getTransactionType()) {
        case BUY:
          holdings.put(coin, holdings.getOrDefault(coin, 0.0) + amount);
          break;
        case SELL:
          holdings.put(coin, holdings.getOrDefault(coin, 0.0) - amount);
          break;
      }
    }

    double totalValue = 0.0;
    for (Map.Entry<String, Double> holding : holdings.entrySet()) {
      String coin = holding.getKey();
      double amount = holding.getValue();

      TreeMap<Instant, Double> coinPrices = historicalPrices.getOrDefault(coin, new TreeMap<>());
      Optional<Double> coinPrice = getPriceNearestTo(date, coinPrices);
      if (coinPrice.isPresent()) {
        totalValue += amount * coinPrice.get();
      }
    }

    return totalValue;
  }

  private Optional<Double> getPriceNearestTo(Instant dateTime, TreeMap<Instant, Double> prices) {
    Double exactPrice = prices.get(dateTime);
    if (exactPrice != null) {
      return Optional.of(exactPrice);
    }

    Map.Entry<Instant, Double> floorEntry = prices.floorEntry(dateTime);
    if (floorEntry != null) {
      return Optional.of(floorEntry.getValue());
    }

    Map.Entry<Instant, Double> ceilingEntry = prices.ceilingEntry(dateTime);
    if (ceilingEntry != null) {
      return Optional.of(ceilingEntry.getValue());
    }

    return Optional.empty();
  }
}
