package com.example.hodlhub.service;

import java.math.BigDecimal;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

/** One row of the "Transaction Records" that Binance exports. */
record BinanceRecord(
    Instant time, String account, String operation, String coin, BigDecimal change) {
  private static final DateTimeFormatter TIME_FORMAT =
      DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

  enum Kind {
    TRADE,
    CARD,
    REWARD,
    DEPOSIT,
    WITHDRAWAL,
    P2P,
    FUTURES,
    INTERNAL,
    UNKNOWN
  }

  /** The records from the oldest to the newest. */
  static List<BinanceRecord> parse(String csv) {
    List<List<String>> lines =
        csv.replace("\uFEFF", "")
            .lines()
            .filter(line -> !line.isBlank())
            .map(BinanceRecord::split)
            .toList();
    List<String> header =
        lines.isEmpty()
            ? List.of()
            : lines.getFirst().stream().map(name -> name.toLowerCase(Locale.ROOT)).toList();
    // Binance has called this column both "Time" and "UTC_Time".
    int time = header.indexOf("time") >= 0 ? header.indexOf("time") : header.indexOf("utc_time");
    int account = header.indexOf("account");
    int operation = header.indexOf("operation");
    int coin = header.indexOf("coin");
    int change = header.indexOf("change");
    if (Stream.of(time, account, operation, coin, change).anyMatch(column -> column < 0)) {
      throw new IllegalArgumentException(
          "This doesn't look like the Transaction Records from Binance. The file needs the columns Time, Account, Operation, Coin and Change.");
    }

    List<BinanceRecord> records = new ArrayList<>();
    for (int i = 1; i < lines.size(); i++) {
      List<String> line = lines.get(i);
      try {
        records.add(
            new BinanceRecord(
                parseTime(line.get(time)),
                line.get(account),
                line.get(operation),
                line.get(coin),
                new BigDecimal(line.get(change))));
      } catch (DateTimeException | NumberFormatException | IndexOutOfBoundsException e) {
        throw new IllegalArgumentException("We couldn't read row " + (i + 1) + " of this file.");
      }
    }
    records.sort(Comparator.comparing(BinanceRecord::time));
    return records;
  }

  boolean isFee() {
    return operation.toLowerCase(Locale.ROOT).contains("fee");
  }

  Kind kind() {
    String name = operation.toLowerCase(Locale.ROOT);
    if (containsAny(name, "transfer", "subscription", "redemption")) return Kind.INTERNAL;
    if (account.toLowerCase(Locale.ROOT).contains("futures")) return Kind.FUTURES;
    if (containsAny(name, "with card", "fiat ocbs")) return Kind.CARD;
    if (containsAny(name, "p2p")) return Kind.P2P;
    if (containsAny(name, "withdraw")) return Kind.WITHDRAWAL;
    if (name.equals("deposit")) return Kind.DEPOSIT;
    if (containsAny(name, "interest", "reward", "airdrop", "distribution", "cashback")) {
      return Kind.REWARD;
    }
    if (name.startsWith("transaction ")
        || containsAny(name, "convert", "small assets exchange")
        || List.of("buy", "sell", "fee").contains(name)) {
      return Kind.TRADE;
    }
    return Kind.UNKNOWN;
  }

  private static boolean containsAny(String name, String... words) {
    return Stream.of(words).anyMatch(name::contains);
  }

  private static Instant parseTime(String time) {
    // Some exports shorten the year to two digits.
    String fullTime = time.indexOf('-') == 2 ? "20" + time : time;
    return LocalDateTime.parse(fullTime, TIME_FORMAT).toInstant(ZoneOffset.UTC);
  }

  private static List<String> split(String line) {
    List<String> values = new ArrayList<>();
    StringBuilder value = new StringBuilder();
    boolean isQuoted = false;
    for (char character : line.toCharArray()) {
      if (character == '"') {
        isQuoted = !isQuoted;
      } else if (character == ',' && !isQuoted) {
        values.add(value.toString().strip());
        value.setLength(0);
      } else {
        value.append(character);
      }
    }
    values.add(value.toString().strip());
    return values;
  }
}
