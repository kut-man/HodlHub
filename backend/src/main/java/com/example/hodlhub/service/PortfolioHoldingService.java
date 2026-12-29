package com.example.hodlhub.service;

import static com.example.hodlhub.config.BaseCoin.BASE_CURRENCY;

import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class PortfolioHoldingService {
  private final TransactionRepository transactionRepository;
  private final BinanceApiClient binanceApiClient;
  private final PortfolioPositionService portfolioPositionService;

  public List<PortfolioHolding> getHoldings(Portfolio portfolio) {
    List<Transaction> transactions =
        transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(portfolio.getId());
    List<CoinNetAmountProjection> coinNetAmountProjectionList =
        transactionRepository.findNetAmountsByPortfolio(portfolio.getId());

    List<PortfolioHolding> holdings = new ArrayList<>();

    List<String> tickers = getTickers(coinNetAmountProjectionList);
    Map<String, Double> allCoinPricesMap = binanceApiClient.fetchPrices(tickers);
    Map<String, Double> changes1h = binanceApiClient.fetchPriceChanges(tickers, "1h");
    Map<String, Double> changes24h = binanceApiClient.fetchPriceChanges(tickers, "1d");
    Map<String, Double> changes7d = binanceApiClient.fetchPriceChanges(tickers, "7d");

    Map<String, PortfolioPosition> positions =
        portfolioPositionService.calculatePositions(transactions);

    for (CoinNetAmountProjection projection : coinNetAmountProjectionList) {
      String ticker = projection.getCoinTicker();
      String tradingPair = ticker + BASE_CURRENCY;
      double quantity = projection.getNetAmount();

      if (Stream.of(allCoinPricesMap, changes1h, changes24h, changes7d)
          .anyMatch(prices -> !prices.containsKey(tradingPair))) {
        log.warn("No prices for {}", tradingPair);
        continue;
      }

      PortfolioPosition position = positions.get(ticker);
      double amountHeld = position.amountHeld().doubleValue();
      double averagePurchasePrice =
          amountHeld > 0 ? position.totalCost().doubleValue() / amountHeld : 0;

      double totalValue = quantity * allCoinPricesMap.get(tradingPair);
      double totalCost = averagePurchasePrice * quantity;

      double unrealizedProfit = quantity > 0 ? totalValue - totalCost : 0;
      double profitLoss = position.realizedProfit().doubleValue() + unrealizedProfit;
      double totalSpent = position.totalSpent().doubleValue();
      double plPercentValue = totalSpent > 0 ? (profitLoss / totalSpent) * 100 : 0.0;

      PortfolioHolding holding = new PortfolioHolding();
      holding.setTicker(ticker);
      holding.setName(projection.getCoinName());
      holding.setQuantity(quantity);
      holding.setAveragePurchasePrice(averagePurchasePrice);
      holding.setCurrentPrice(allCoinPricesMap.get(tradingPair));
      holding.setTotalValue(totalValue);
      holding.setOneHourChangePercent(changes1h.get(tradingPair));
      holding.setYesterdayChangePercent(changes24h.get(tradingPair));
      holding.setSevenDaysChangePercent(changes7d.get(tradingPair));
      holding.setPlValue(profitLoss);
      holding.setPlPercentValue(plPercentValue);

      holdings.add(holding);
    }

    return holdings;
  }

  public List<String> getTickers(List<CoinNetAmountProjection> projections) {
    return projections.stream()
        .map(CoinNetAmountProjection::getCoinTicker)
        .map(ticker -> ticker + BASE_CURRENCY)
        .toList();
  }
}
