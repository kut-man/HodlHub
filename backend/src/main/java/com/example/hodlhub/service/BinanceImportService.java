package com.example.hodlhub.service;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.dto.response.PortfolioImportResponse;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.repository.PortfolioRepository;
import com.example.hodlhub.repository.TransactionRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Turns the "Transaction Records" of Binance into a new portfolio. A record is one change of one
 * balance, so a trade is several records with the same time: the coin that came in, the coin that
 * went out, and the fee.
 */
@Service
@RequiredArgsConstructor
public class BinanceImportService {
  private static final int VALUE_SCALE = 9;
  private static final String USDT = "USDT";

  private final PortfolioRepository portfolioRepository;
  private final TransactionRepository transactionRepository;
  private final PortfolioPositionService portfolioPositionService;
  private final CoinService coinService;
  private final UserService userService;
  private final BinanceApiClient binanceApiClient;

  @Transactional
  public PortfolioImportResponse importRecords(
      String csv, String fileName, boolean isPreview, String email) {
    ZoneOffset offset = BinanceRecord.parseOffset(fileName);
    List<BinanceRecord> records = BinanceRecord.parse(csv, offset);
    Import result = new Import();
    result.addAll(records);
    if (result.transactions.isEmpty()) {
      throw new IllegalArgumentException("We found no transactions in this file.");
    }

    Integer portfolioId = isPreview ? null : save(result.transactions, email);
    return new PortfolioImportResponse(
        portfolioId,
        records.size(),
        result.transactions.size(),
        records.getFirst().time(),
        records.getLast().time(),
        offset.equals(ZoneOffset.UTC) ? "UTC" : "UTC" + offset,
        result.getHoldings(),
        result.skippedRows);
  }

  private int save(List<Transaction> transactions, String email) {
    Portfolio portfolio = new Portfolio();
    portfolio.setName("Binance");
    portfolio.setAvatar("🔶");
    portfolio.setColor("oklch(79.5% 0.184 86.047)");
    portfolio.setUser(userService.getUser(email));
    portfolio.setCreated(new Date());
    portfolioRepository.save(portfolio);

    transactions.forEach(transaction -> transaction.setPortfolio(portfolio));
    transactionRepository.saveAll(transactions);
    return portfolio.getId();
  }

  private class Import {
    private final Map<String, Coin> coins =
        coinService.getCoins().stream()
            .collect(Collectors.toMap(Coin::getTicker, Function.identity()));
    private final List<Transaction> transactions = new ArrayList<>();
    private final Map<String, Integer> skippedRows = new TreeMap<>();
    private final Map<String, BigDecimal> futuresResult = new LinkedHashMap<>();
    private Instant futuresTime;

    void addAll(List<BinanceRecord> records) {
      Map<Instant, List<BinanceRecord>> recordsByTime =
          records.stream()
              .collect(
                  Collectors.groupingBy(
                      BinanceRecord::time, LinkedHashMap::new, Collectors.toList()));
      recordsByTime.forEach(this::addMoment);
      addFuturesResult();
    }

    private void addMoment(Instant time, List<BinanceRecord> records) {
      Map<String, BigDecimal> trade = new LinkedHashMap<>();
      BigDecimal usdPaid = BigDecimal.ZERO;
      // The fee goes last, so that a coin which only paid the fee comes after the traded ones.
      List<BinanceRecord> sortedRecords =
          records.stream().sorted(Comparator.comparing(BinanceRecord::isFee)).toList();

      for (BinanceRecord row : sortedRecords) {
        BinanceRecord.Kind kind = row.kind();
        String ticker = row.coin();
        if (kind == BinanceRecord.Kind.INTERNAL) continue;
        if (kind == BinanceRecord.Kind.CARD && !coins.containsKey(ticker)) {
          // The card was charged in this currency. Only dollars tell us the value.
          if (ticker.equals(TransactionInput.USD) && row.change().signum() < 0) {
            usdPaid = usdPaid.subtract(row.change());
          }
          continue;
        }
        if (kind == BinanceRecord.Kind.UNKNOWN || !coins.containsKey(ticker)) {
          String reason = kind == BinanceRecord.Kind.UNKNOWN ? row.operation() : ticker;
          skippedRows.merge(reason, 1, Integer::sum);
          continue;
        }
        if (kind == BinanceRecord.Kind.FUTURES) {
          addToFuturesResult(time, ticker, row.change());
          continue;
        }

        // Money that was won or lost in futures has to be counted before it is spent.
        addFuturesResult();
        switch (kind) {
          case TRADE, CARD -> trade.merge(ticker, row.change(), BigDecimal::add);
          case REWARD -> add(time, ticker, row.change(), BigDecimal.ZERO);
          // Moving coins away is not a profit, so they leave with what was paid for them.
          case WITHDRAWAL -> add(time, ticker, row.change(), getCost(ticker, row.change()));
          default -> add(time, ticker, row.change(), getMarketValue(ticker, row.change(), time));
        }
      }
      trade.values().removeIf(change -> change.signum() == 0);
      addTrade(time, trade, usdPaid);
    }

    /** What came in is worth the same as what went out for it, including the fee. */
    private void addTrade(Instant time, Map<String, BigDecimal> trade, BigDecimal usdPaid) {
      List<String> incoming =
          trade.keySet().stream().filter(ticker -> trade.get(ticker).signum() > 0).toList();
      List<String> outgoing =
          trade.keySet().stream().filter(ticker -> trade.get(ticker).signum() < 0).toList();

      if (incoming.size() == 1 && outgoing.isEmpty() && usdPaid.signum() > 0) {
        add(time, incoming.getFirst(), trade.get(incoming.getFirst()), usdPaid);
        return;
      }
      if (incoming.size() != 1 || outgoing.isEmpty()) {
        // Several trades in the same second, or half of one.
        trade.forEach(
            (ticker, change) -> add(time, ticker, change, getMarketValue(ticker, change, time)));
        return;
      }

      String received = incoming.getFirst();
      String given = outgoing.getFirst();
      List<String> fees = outgoing.subList(1, outgoing.size());
      Map<String, BigDecimal> values = new HashMap<>();
      fees.forEach(ticker -> values.put(ticker, getMarketValue(ticker, trade.get(ticker), time)));
      BigDecimal feeValue = values.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);

      boolean isSale = received.equals(USDT);
      if (isSale) {
        values.put(received, getMarketValue(received, trade.get(received), time));
        values.put(given, values.get(received).subtract(feeValue).max(BigDecimal.ZERO));
      } else {
        values.put(given, getMarketValue(given, trade.get(given), time));
        values.put(received, values.get(given).add(feeValue));
      }

      Transaction transaction = newTransaction(time);
      Stream.concat(isSale ? Stream.of(given, received) : Stream.of(received, given), fees.stream())
          .forEach(ticker ->
              transaction.addEntry(coins.get(ticker), trade.get(ticker), values.get(ticker)));
    }

    private void addToFuturesResult(Instant time, String ticker, BigDecimal change) {
      if (futuresTime != null && !isSameMonth(futuresTime, time)) addFuturesResult();
      futuresResult.merge(ticker, change, BigDecimal::add);
      futuresTime = time;
    }

    /** At most one transaction for the futures of a month. Nothing was given or received for it. */
    private void addFuturesResult() {
      futuresResult.forEach((ticker, change) -> add(futuresTime, ticker, change, BigDecimal.ZERO));
      futuresResult.clear();
      futuresTime = null;
    }

    private void add(Instant time, String ticker, BigDecimal change, BigDecimal value) {
      if (change.signum() != 0) newTransaction(time).addEntry(coins.get(ticker), change, value);
    }

    private Transaction newTransaction(Instant time) {
      Transaction transaction = new Transaction();
      transaction.setDate(time.atOffset(ZoneOffset.UTC));
      transactions.add(transaction);
      return transaction;
    }

    private BigDecimal getCost(String ticker, BigDecimal change) {
      PortfolioPosition position =
          portfolioPositionService.calculatePositions(transactions).get(ticker);
      return position == null || position.amountHeld().signum() <= 0
          ? BigDecimal.ZERO
          : position
              .totalCost()
              .multiply(change.abs())
              .divide(position.amountHeld(), VALUE_SCALE, RoundingMode.HALF_UP);
    }

    private BigDecimal getMarketValue(String ticker, BigDecimal change, Instant time) {
      double price =
          binanceApiClient
              .fetchPriceAt(ticker, time)
              .orElseThrow(() ->
                  new IllegalArgumentException(
                      "We couldn't find the price of " + ticker + " at " + time + "."));
      return change
          .abs()
          .multiply(BigDecimal.valueOf(price))
          .setScale(VALUE_SCALE, RoundingMode.HALF_UP);
    }

    List<PortfolioImportResponse.Holding> getHoldings() {
      Map<String, BigDecimal> quantities = new TreeMap<>();
      transactions.stream()
          .flatMap(transaction -> transaction.getEntries().stream())
          .forEach(entry ->
              quantities.merge(entry.getCoin().getTicker(), entry.getChange(), BigDecimal::add));
      quantities.values().removeIf(quantity -> quantity.signum() == 0);
      return quantities.entrySet().stream()
          .map(entry ->
              new PortfolioImportResponse.Holding(
                  entry.getKey(),
                  coins.get(entry.getKey()).getName(),
                  entry.getValue().doubleValue()))
          .toList();
    }
  }

  private static boolean isSameMonth(Instant one, Instant other) {
    return YearMonth.from(one.atOffset(ZoneOffset.UTC))
        .equals(YearMonth.from(other.atOffset(ZoneOffset.UTC)));
  }
}
