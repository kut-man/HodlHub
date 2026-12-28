package com.example.hodlhub.service;

import static com.example.hodlhub.config.BaseCoin.BASE_CURRENCY;

import com.example.hodlhub.dto.request.PortfolioInput;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.CoinRepository;
import com.example.hodlhub.repository.PortfolioRepository;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import com.example.hodlhub.util.enums.TransactionType;
import com.example.hodlhub.util.exceptions.CoinNotExistsException;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import com.example.hodlhub.util.exceptions.ResourceNotFoundException;
import java.time.OffsetDateTime;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class PortfolioService {
  private final PortfolioRepository portfolioRepository;
  private final TransactionRepository transactionRepository;
  private final CoinRepository coinRepository;
  private final UserService userService;
  private final PortfolioStatisticsService portfolioStatisticsService;
  private final PortfolioHoldingService portfolioHoldingService;

  public PortfolioService(
      PortfolioRepository portfolioRepository,
      UserService userService,
      TransactionRepository transactionRepository,
      CoinRepository coinRepository,
      PortfolioStatisticsService portfolioStatisticsService,
      PortfolioHoldingService portfolioHoldingService) {
    this.portfolioRepository = portfolioRepository;
    this.userService = userService;
    this.transactionRepository = transactionRepository;
    this.coinRepository = coinRepository;
    this.portfolioStatisticsService = portfolioStatisticsService;
    this.portfolioHoldingService = portfolioHoldingService;
  }

  public void create(PortfolioInput input, String email) {
    Portfolio portfolio = new Portfolio();
    portfolio.setName(input.name());
    portfolio.setColor(input.color());
    portfolio.setAvatar(input.avatar());
    portfolio.setUser(userService.getUser(email));
    portfolio.setCreated(new Date());
    portfolioRepository.save(portfolio);
  }

  public void update(PortfolioInput input, int portfolioId, String email) {
    User user = userService.getUser(email);
    Portfolio portfolio =
        portfolioRepository
            .findByIdAndUserId(portfolioId, user.getId())
            .orElseThrow(() -> new PortfolioNotExistsException("/portfolio"));
    portfolio.setName(input.name());
    portfolio.setColor(input.color());
    portfolio.setAvatar(input.avatar());
    portfolioRepository.save(portfolio);
  }

  public List<Portfolio> getPortfolios(String email) {
    List<Portfolio> portfolioList = userService.getUser(email).getPortfolioList();

    for (Portfolio portfolio : portfolioList) {
      double totalAmount = calculateTotalAmount(portfolio);
      portfolio.setTotalAmount(totalAmount);
    }

    return portfolioList;
  }

  public Portfolio getById(int portfolioId, String email) {
    User user = userService.getUser(email);
    Portfolio portfolio =
        portfolioRepository
            .findByIdAndUserId(portfolioId, user.getId())
            .orElseThrow(() -> new PortfolioNotExistsException("/portfolio"));

    List<CoinNetAmountProjection> coinNetAmountProjectionList =
        transactionRepository.findNetAmountsByPortfolio(portfolio.getId());

    if (coinNetAmountProjectionList.isEmpty()) {
      portfolio.setTotalAmount(0.0);
      return portfolio;
    }

    List<PortfolioHolding> holdings = portfolioHoldingService.getHoldings(portfolio);
    portfolio.setHoldings(holdings);

    List<Transaction> transactions = transactionRepository.findByPortfolioId(portfolio.getId());
    portfolio.setStatistics(portfolioStatisticsService.getStatistics(transactions, holdings));

    double totalAmount = calculateTotalAmount(holdings);
    portfolio.setTotalAmount(totalAmount);

    double value24HoursAgo =
        calculateValue24HoursAgoAdjusted(transactions, coinNetAmountProjectionList, holdings);

    portfolio.setValueChange24h(totalAmount - value24HoursAgo);

    double percentageChange24h = 0;
    if (value24HoursAgo != 0) {
      percentageChange24h = ((totalAmount - value24HoursAgo) / value24HoursAgo) * 100;
    }
    portfolio.setValueChangePercentage24h(percentageChange24h);

    return portfolio;
  }

  public void delete(int portfolioId, String email) {
    Optional<Portfolio> portfolio = portfolioRepository.findById(portfolioId);
    if (portfolio.isPresent() && Objects.equals(portfolio.get().getUser().getEmail(), email)) {
      portfolioRepository.delete(portfolio.get());
    } else {
      throw new PortfolioNotExistsException("/portfolio");
    }
  }

  public Optional<Portfolio> getByIdAndUserId(int portfolioId, int userId) {
    return portfolioRepository.findByIdAndUserId(portfolioId, userId);
  }

  public void deleteHolding(int portfolioId, String ticker, String email) {

    Optional<Portfolio> portfolio = portfolioRepository.findById(portfolioId);
    if (portfolio.isPresent() && Objects.equals(portfolio.get().getUser().getEmail(), email)) {
      Coin coin =
          coinRepository
              .findByTicker(ticker)
              .orElseThrow(() -> new CoinNotExistsException("/portfolio"));

      List<Transaction> transactions =
          transactionRepository.findByPortfolioIdAndCoin(portfolioId, coin);

      if (transactions.isEmpty()) {
        throw new ResourceNotFoundException(
            "No transactions found for the asset in the portfolio", "/portfolio");
      }
      transactionRepository.deleteAll(transactions);
    } else {
      throw new PortfolioNotExistsException("/portfolio");
    }
  }

  private double calculateTotalAmount(Portfolio portfolio) {
    double totalAmount = 0.0;
    List<CoinNetAmountProjection> coinNetAmountProjectionList =
        transactionRepository.findNetAmountsByPortfolio(portfolio.getId());
    List<String> tickers = portfolioHoldingService.getTickers(coinNetAmountProjectionList);
    Map<String, Double> allCoinPricesMap = portfolioHoldingService.fetchPricesForTickers(tickers);

    for (CoinNetAmountProjection projection : coinNetAmountProjectionList) {
      String ticker = projection.getCoinTicker();
      String tradingPair = ticker + BASE_CURRENCY;
      double quantity = projection.getNetAmount();
      double currentPrice = allCoinPricesMap.get(tradingPair);
      totalAmount += quantity * currentPrice;
    }

    return totalAmount;
  }

  private double calculateTotalAmount(List<PortfolioHolding> holdingList) {
    double totalAmount = 0.0;

    for (PortfolioHolding holding : holdingList) {
      double quantity = holding.getQuantity();
      double currentPrice = holding.getCurrentPrice();
      totalAmount += quantity * currentPrice;
    }

    return totalAmount;
  }

  private double calculateValue24HoursAgoAdjusted(
      List<Transaction> transactions,
      List<CoinNetAmountProjection> coinNetAmountProjectionList,
      List<PortfolioHolding> holdings) {
    double value24HoursAgo = 0.0;
    Map<String, Double> netAmounts24hAgo = new HashMap<>();

    for (CoinNetAmountProjection projection : coinNetAmountProjectionList) {
      netAmounts24hAgo.put(projection.getCoinTicker(), projection.getNetAmount());
    }

    List<Transaction> recentTransactions = getTransactionsInLast24Hours(transactions);

    for (Transaction transaction : recentTransactions) {
      String ticker = transaction.getCoin().getTicker();
      double amount = transaction.getAmount();

      if (transaction.getTransactionType() == TransactionType.BUY) {
        netAmounts24hAgo.put(ticker, netAmounts24hAgo.getOrDefault(ticker, 0.0) - amount);
      } else if (transaction.getTransactionType() == TransactionType.SELL) {
        netAmounts24hAgo.put(ticker, netAmounts24hAgo.getOrDefault(ticker, 0.0) + amount);
      }
    }

    for (PortfolioHolding holding : holdings) {
      double netAmount = netAmounts24hAgo.getOrDefault(holding.getTicker(), 0.0);
      double currentPrice = holding.getCurrentPrice();
      double percentageChange = holding.getYesterdayChangePercent() / 100;
      double historicalPrice = currentPrice / (1 + percentageChange);

      value24HoursAgo += netAmount * historicalPrice;
    }

    return value24HoursAgo;
  }

  private List<Transaction> getTransactionsInLast24Hours(List<Transaction> transactions) {
    return transactions.stream()
        .filter(transaction -> transaction.getDate().isAfter(OffsetDateTime.now().minusHours(24)))
        .toList();
  }
}
