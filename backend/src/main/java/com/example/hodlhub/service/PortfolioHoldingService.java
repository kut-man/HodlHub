package com.example.hodlhub.service;

import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class PortfolioHoldingService {
  private final TransactionRepository transactionRepository;
  private final CoinPriceService coinPriceService;
  private final PortfolioPositionService portfolioPositionService;

  /** The most valuable holding comes first. */
  public List<PortfolioHolding> getHoldings(Portfolio portfolio) {
    List<Transaction> transactions =
        transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(portfolio.getId());
    List<CoinNetAmountProjection> coinNetAmountProjectionList =
        transactionRepository.findNetAmountsByPortfolio(portfolio.getId());

    List<PortfolioHolding> holdings = new ArrayList<>();

    Map<String, CoinPrice> prices = coinPriceService.getPrices();

    Map<String, PortfolioPosition> positions =
        portfolioPositionService.calculatePositions(transactions);

    for (CoinNetAmountProjection projection : coinNetAmountProjectionList) {
      String ticker = projection.getCoinTicker();
      double quantity = projection.getNetAmount();

      CoinPrice price = prices.get(ticker);
      if (price == null) {
        log.warn("No price for {}", ticker);
        continue;
      }

      PortfolioPosition position = positions.get(ticker);
      double amountHeld = position.amountHeld().doubleValue();
      double averagePurchasePrice =
          amountHeld > 0 ? position.totalCost().doubleValue() / amountHeld : 0;

      double totalValue = quantity * price.current();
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
      holding.setCurrentPrice(price.current());
      holding.setTotalValue(totalValue);
      holding.setOneHourChangePercent(price.change1h());
      holding.setYesterdayChangePercent(price.change24h());
      holding.setSevenDaysChangePercent(price.change7d());
      holding.setPlValue(profitLoss);
      holding.setPlPercentValue(plPercentValue);

      holdings.add(holding);
    }

    holdings.sort(Comparator.comparingDouble(PortfolioHolding::getTotalValue).reversed());
    return holdings;
  }
}
