package com.example.hodlhub.service;

import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class PortfolioHoldingService {
  private final TransactionRepository transactionRepository;
  private final CoinPriceService coinPriceService;
  private final PortfolioPositionService portfolioPositionService;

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

      PortfolioPosition position = positions.get(ticker);
      double amountHeld = position.amountHeld().doubleValue();
      double averagePurchasePrice =
          amountHeld > 0 ? position.totalCost().doubleValue() / amountHeld : 0;

      PortfolioHolding holding = new PortfolioHolding();
      holding.setTicker(ticker);
      holding.setName(projection.getCoinName());
      holding.setQuantity(quantity);
      holding.setAveragePurchasePrice(averagePurchasePrice);

      CoinPrice price = prices.get(ticker);
      if (price != null) {
        holding.setCurrentPrice(price.current());
        holding.setOneHourChangePercent(price.change1h());
        holding.setYesterdayChangePercent(price.change24h());
        holding.setSevenDaysChangePercent(price.change7d());
      }

      // A fully sold coin needs no price: it is worth nothing, and its profit is known.
      if (price != null || quantity == 0) {
        double totalValue = price != null ? quantity * price.current() : 0;
        double unrealizedProfit = quantity > 0 ? totalValue - averagePurchasePrice * quantity : 0;
        double profitLoss = position.realizedProfit().doubleValue() + unrealizedProfit;
        double totalSpent = position.totalSpent().doubleValue();
        holding.setTotalValue(totalValue);
        holding.setPlValue(profitLoss);
        holding.setPlPercentValue(totalSpent > 0 ? (profitLoss / totalSpent) * 100 : 0.0);
      }

      holdings.add(holding);
    }

    return holdings;
  }
}
