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
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TransactionService {
  private static final DateTimeFormatter SALE_DATE_FORMAT =
      DateTimeFormatter.ofPattern("MMM d, yyyy 'at' HH:mm", Locale.ENGLISH);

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
    if (transaction.getTransactionType() == TransactionType.SELL) checkEnoughCoins(transaction);
    transactionRepository.save(transaction);
  }

  /** The amount must never go below 0, neither on the date of the sale nor at any time after it. */
  private void checkEnoughCoins(Transaction sale) {
    List<Transaction> history =
        transactionRepository.findByPortfolioIdAndCoin(sale.getPortfolio().getId(), sale.getCoin());

    BigDecimal amountOnSaleDate =
        history.stream()
            .filter(transaction -> !transaction.getDate().isAfter(sale.getDate()))
            .map(this::amountChange)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

    List<Transaction> laterTransactions =
        history.stream()
            .filter(transaction -> transaction.getDate().isAfter(sale.getDate()))
            .sorted(Comparator.comparing(Transaction::getDate).thenComparing(Transaction::getId))
            .toList();

    BigDecimal amountHeld = amountOnSaleDate;
    BigDecimal lowestAmount = amountOnSaleDate;
    for (Transaction transaction : laterTransactions) {
      amountHeld = amountHeld.add(amountChange(transaction));
      lowestAmount = lowestAmount.min(amountHeld);
    }

    if (sale.getAmount().compareTo(lowestAmount) <= 0) return;

    String ticker = sale.getCoin().getTicker();
    String situation =
        "You had %s %s on %s"
            .formatted(format(amountOnSaleDate), ticker, SALE_DATE_FORMAT.format(sale.getDate()));
    String advice =
        sale.getAmount().compareTo(amountOnSaleDate) > 0
            ? ". Add the missing purchase first, or change the date."
            : ", but you sold coins after that. You can sell at most %s %s on this date."
                .formatted(format(lowestAmount.max(BigDecimal.ZERO)), ticker);
    throw new NotEnoughCoinsException(situation + advice, "/transaction");
  }

  private BigDecimal amountChange(Transaction transaction) {
    return transaction.getTransactionType() == TransactionType.BUY
        ? transaction.getAmount()
        : transaction.getAmount().negate();
  }

  private String format(BigDecimal amount) {
    return amount.signum() == 0 ? "0" : amount.stripTrailingZeros().toPlainString();
  }
}
