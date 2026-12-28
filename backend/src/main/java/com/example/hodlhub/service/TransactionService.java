package com.example.hodlhub.service;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.enums.TransactionType;
import com.example.hodlhub.util.exceptions.CoinNotExistsException;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class TransactionService {
  private final TransactionRepository transactionRepository;
  private final PortfolioService portfolioService;
  private final CoinService coinService;
  private final UserService userService;

  public TransactionService(
      TransactionRepository transactionRepository,
      PortfolioService portfolioService,
      CoinService coinService,
      UserService userService) {
    this.transactionRepository = transactionRepository;
    this.portfolioService = portfolioService;
    this.coinService = coinService;
    this.userService = userService;
  }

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
    transactionRepository.save(transaction);
  }
}
