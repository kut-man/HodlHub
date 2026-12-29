package com.example.hodlhub.service;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.enums.TransactionType;
import com.example.hodlhub.util.exceptions.CoinNotExistsException;
import com.example.hodlhub.util.exceptions.NotEnoughCoinsException;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import com.example.hodlhub.util.exceptions.ResourceNotFoundException;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TransactionService {
  private final TransactionRepository transactionRepository;
  private final PortfolioService portfolioService;
  private final CoinService coinService;
  private final UserService userService;

  private Transaction toEntity(TransactionInput input) {
    Transaction transaction = new Transaction();
    transaction.setTransactionType(TransactionType.valueOf(input.transactionType().toUpperCase()));
    transaction.setAmount(input.amount());
    transaction.setPricePerCoin(input.pricePerCoin());

    Coin coin = new Coin();
    coin.setTicker(input.coin());
    transaction.setCoin(coin);

    Portfolio portfolio = new Portfolio();
    portfolio.setId(input.portfolioId());
    transaction.setPortfolio(portfolio);

    if (input.date() != null) {
      DateTimeFormatter formatter =
          DateTimeFormatter.ofPattern("EEE MMM dd yyyy HH:mm:ss 'GMT'Z (zzzz)", Locale.ENGLISH);
      transaction.setDate(OffsetDateTime.parse(input.date(), formatter));
    } else {
      transaction.setDate(OffsetDateTime.now());
    }
    return transaction;
  }

  public void create(TransactionInput input, String email) {
    Transaction transaction = toEntity(input);
    Optional<Portfolio> portfolio =
        portfolioService.getByIdAndUserId(
            transaction.getPortfolio().getId(), userService.getUser(email).getId());
    if (portfolio.isEmpty()) throw new PortfolioNotExistsException("/transaction");

    Coin coin = coinService.getCoinByTicker(transaction.getCoin().getTicker());
    if (coin == null) throw new CoinNotExistsException("/transaction");

    transaction.setCoin(coin);
    if (transaction.getTransactionType() == TransactionType.SELL) {
      List<Transaction> history = new ArrayList<>(getCoinHistory(transaction));
      history.add(transaction);
      if (!hasEnoughCoins(history)) throw new NotEnoughCoinsException("/transaction");
    }
    transactionRepository.save(transaction);
  }

  public List<Transaction> getTransactions(int portfolioId, String email) {
    portfolioService
        .getByIdAndUserId(portfolioId, userService.getUser(email).getId())
        .orElseThrow(() -> new PortfolioNotExistsException("/transaction"));
    return transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(portfolioId).reversed();
  }

  public void update(int id, TransactionInput input, String email) {
    Transaction current = getTransaction(id, email);
    Transaction updated = toEntity(input);
    updated.setId(id);
    updated.setPortfolio(current.getPortfolio());
    updated.setCoin(current.getCoin());

    List<Transaction> history = getCoinHistory(current);
    List<Transaction> updatedHistory =
        history.stream().map(other -> other.getId() == id ? updated : other).toList();
    // Old portfolios can already have sold too much, and must still be able to fix a mistake.
    if (hasEnoughCoins(history) && !hasEnoughCoins(updatedHistory)) {
      throw new NotEnoughCoinsException(
          "With this change, a sale would have more coins than you had. Please check the quantity and the date.",
          "/transaction");
    }
    transactionRepository.save(updated);
  }

  public void delete(int id, String email) {
    Transaction transaction = getTransaction(id, email);

    if (transaction.getTransactionType() == TransactionType.BUY) {
      List<Transaction> remaining =
          getCoinHistory(transaction).stream().filter(other -> other.getId() != id).toList();
      if (!hasEnoughCoins(remaining)) {
        throw new NotEnoughCoinsException(
            "Without this purchase, a sale would have more coins than you had. Please remove the sale first.",
            "/transaction");
      }
    }
    transactionRepository.delete(transaction);
  }

  private Transaction getTransaction(int id, String email) {
    return transactionRepository
        .findByIdAndPortfolioUserEmail(id, email)
        .orElseThrow(() -> new ResourceNotFoundException("Transaction not found!", "/transaction"));
  }

  private List<Transaction> getCoinHistory(Transaction transaction) {
    return transactionRepository.findByPortfolioIdAndCoinOrderById(
        transaction.getPortfolio().getId(), transaction.getCoin());
  }

  // Checks the whole history, because an older sale can take coins that a later one needs.
  private boolean hasEnoughCoins(List<Transaction> history) {
    List<Transaction> sortedHistory =
        history.stream()
            .sorted(Comparator.comparing(transaction -> transaction.getDate().toInstant()))
            .toList();

    BigDecimal amountHeld = BigDecimal.ZERO;
    for (Transaction transaction : sortedHistory) {
      amountHeld =
          transaction.getTransactionType() == TransactionType.BUY
              ? amountHeld.add(transaction.getAmount())
              : amountHeld.subtract(transaction.getAmount());
      if (amountHeld.signum() < 0) return false;
    }
    return true;
  }
}
