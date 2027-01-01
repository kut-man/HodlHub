package com.example.hodlhub.service;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.TransactionEntry;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.enums.TransactionType;
import com.example.hodlhub.util.exceptions.CoinNotExistsException;
import com.example.hodlhub.util.exceptions.NotEnoughCoinsException;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import com.example.hodlhub.util.exceptions.ResourceNotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransactionService {
  private static final int VALUE_SCALE = 9;

  private final TransactionRepository transactionRepository;
  private final PortfolioService portfolioService;
  private final CoinService coinService;
  private final UserService userService;
  private final BinanceApiClient binanceApiClient;

  public void create(TransactionInput input, String email) {
    Portfolio portfolio = getPortfolio(input.portfolioId(), email);
    Transaction transaction = toEntity(input, getCoin(input.coin()));
    transaction.setPortfolio(portfolio);

    List<Transaction> history = getHistory(portfolio);
    List<Transaction> newHistory = new ArrayList<>(history);
    newHistory.add(transaction);
    requireEnoughCoins(
        history,
        newHistory,
        "You didn't have enough %s at that time. Please check the quantity and the date, or choose USD if you used new money.");
    transactionRepository.save(transaction);
  }

  public List<Transaction> getTransactions(int portfolioId, String email) {
    return getHistory(getPortfolio(portfolioId, email)).reversed();
  }

  @Transactional
  public void update(int id, TransactionInput input, String email) {
    Transaction transaction = getTransaction(id, email);
    Transaction updated = toEntity(input, transaction.getEntries().getFirst().getCoin());

    List<Transaction> history = getHistory(transaction.getPortfolio());
    requireEnoughCoins(
        history,
        history.stream().map(other -> other.getId() == id ? updated : other).toList(),
        "With this change, you would have used more %s than you had. Please check the quantity and the date.");

    transaction.setDate(updated.getDate());
    transaction.getEntries().clear();
    updated
        .getEntries()
        .forEach(
            entry -> transaction.addEntry(entry.getCoin(), entry.getChange(), entry.getValue()));
    transactionRepository.save(transaction);
  }

  public void delete(int id, String email) {
    Transaction transaction = getTransaction(id, email);

    List<Transaction> history = getHistory(transaction.getPortfolio());
    requireEnoughCoins(
        history,
        history.stream().filter(other -> other.getId() != id).toList(),
        "A later transaction needs the %s from this one. Please remove the later one first.");
    transactionRepository.delete(transaction);
  }

  private Transaction toEntity(TransactionInput input, Coin coin) {
    boolean isPurchase =
        TransactionType.valueOf(input.transactionType().toUpperCase()) == TransactionType.BUY;
    BigDecimal total =
        input.total() != null ? input.total() : input.amount().multiply(input.pricePerCoin());
    boolean hasCurrencyEntry =
        !input.currency().equals(TransactionInput.USD) && total.signum() != 0;
    BigDecimal value = hasCurrencyEntry ? toUsd(total, input.currency(), input.date()) : total;

    Transaction transaction = new Transaction();
    transaction.setDate(input.date());
    transaction.addEntry(coin, isPurchase ? input.amount() : input.amount().negate(), value);
    if (hasCurrencyEntry) {
      if (input.currency().equals(coin.getTicker())) {
        throw new IllegalArgumentException("Please choose two different assets.");
      }
      transaction.addEntry(getCoin(input.currency()), isPurchase ? total.negate() : total, value);
    }
    return transaction;
  }

  private BigDecimal toUsd(BigDecimal amount, String currency, OffsetDateTime date) {
    double price =
        binanceApiClient
            .fetchPriceAt(currency, date.toInstant())
            .orElseThrow(() ->
                new IllegalArgumentException(
                    "We don't know the price of " + currency + " at that time."));
    return amount
        .multiply(BigDecimal.valueOf(price))
        .setScale(VALUE_SCALE, RoundingMode.HALF_UP)
        .stripTrailingZeros();
  }

  private Coin getCoin(String ticker) {
    Coin coin = coinService.getCoinByTicker(ticker);
    if (coin == null) throw new CoinNotExistsException("/transaction");
    return coin;
  }

  private Portfolio getPortfolio(int portfolioId, String email) {
    return portfolioService
        .getByIdAndUserId(portfolioId, userService.getUser(email).getId())
        .orElseThrow(() -> new PortfolioNotExistsException("/transaction"));
  }

  private Transaction getTransaction(int id, String email) {
    return transactionRepository
        .findByIdAndPortfolioUserEmail(id, email)
        .orElseThrow(() -> new ResourceNotFoundException("Transaction not found!", "/transaction"));
  }

  private List<Transaction> getHistory(Portfolio portfolio) {
    return transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(portfolio.getId());
  }

  // An imported history can already have used too much, and must still be possible to fix.
  private static void requireEnoughCoins(
      List<Transaction> history, List<Transaction> newHistory, String message) {
    Set<String> missingCoins = findMissingCoins(newHistory);
    missingCoins.removeAll(findMissingCoins(history));
    if (!missingCoins.isEmpty()) {
      throw new NotEnoughCoinsException(
          message.formatted(String.join(", ", missingCoins)), "/transaction");
    }
  }

  // Checks the whole history, because an older transaction can take coins that a later one needs.
  private static Set<String> findMissingCoins(List<Transaction> history) {
    List<Transaction> sortedHistory =
        history.stream()
            .sorted(Comparator.comparing(transaction -> transaction.getDate().toInstant()))
            .toList();

    Map<String, BigDecimal> amountsHeld = new HashMap<>();
    Set<String> missingCoins = new TreeSet<>();
    for (Transaction transaction : sortedHistory) {
      for (TransactionEntry entry : transaction.getEntries()) {
        String ticker = entry.getCoin().getTicker();
        BigDecimal amountHeld = amountsHeld.merge(ticker, entry.getChange(), BigDecimal::add);
        if (amountHeld.signum() < 0) missingCoins.add(ticker);
      }
    }
    return missingCoins;
  }
}
