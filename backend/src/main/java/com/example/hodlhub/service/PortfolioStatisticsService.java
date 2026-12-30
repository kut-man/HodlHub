package com.example.hodlhub.service;

import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.PortfolioStatistics;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.enums.TransactionType;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class PortfolioStatisticsService {

  public PortfolioStatistics getStatistics(
      List<Transaction> transactions, List<PortfolioHolding> holdingList) {
    PortfolioStatistics statistic = new PortfolioStatistics();
    // The profit of a coin without a price is unknown, so what it cost doesn't count either.
    List<PortfolioHolding> valuedHoldings =
        holdingList.stream().filter(holding -> holding.getPlValue() != null).toList();
    Set<String> valuedTickers =
        valuedHoldings.stream().map(PortfolioHolding::getTicker).collect(Collectors.toSet());

    double totalPlValue = calculateTotalPlValue(valuedHoldings);
    statistic.setTotalPlValue(totalPlValue);
    double allTotalBuySpent =
        calculateCostBasis(
            transactions.stream()
                .filter(transaction -> valuedTickers.contains(transaction.getCoin().getTicker()))
                .toList());
    statistic.setAllTotalBuySpent(allTotalBuySpent);
    if (allTotalBuySpent != 0) {
      double totalPlPercentValue = (totalPlValue / allTotalBuySpent) * 100;
      statistic.setTotalPlPercentValue(totalPlPercentValue);
    } else {
      statistic.setTotalPlPercentValue(0);
    }

    findBestPerformer(valuedHoldings)
        .ifPresent(best -> {
          statistic.setBestName(best.getName());
          statistic.setBestTicker(best.getTicker());
          statistic.setBestPlValue(best.getPlValue());
          statistic.setBestPlPercentValue(best.getPlPercentValue());
        });
    findWorstPerformer(valuedHoldings)
        .ifPresent(worst -> {
          statistic.setWorstName(worst.getName());
          statistic.setWorstTicker(worst.getTicker());
          statistic.setWorstPlValue(worst.getPlValue());
          statistic.setWorstPlPercentValue(worst.getPlPercentValue());
        });
    return statistic;
  }

  private double calculateTotalPlValue(List<PortfolioHolding> holdingList) {
    return holdingList.stream().mapToDouble(PortfolioHolding::getPlValue).sum();
  }

  private double calculateCostBasis(List<Transaction> transactions) {
    double totalCost = 0.0;

    for (Transaction transaction : transactions) {
      if (transaction.getTransactionType() == TransactionType.BUY) {
        double cost = transaction.getAmount().multiply(transaction.getPricePerCoin()).doubleValue();
        totalCost += cost;
      }
    }

    return totalCost;
  }

  private Optional<PortfolioHolding> findBestPerformer(List<PortfolioHolding> holdingList) {
    return holdingList.stream().max(Comparator.comparingDouble(PortfolioHolding::getPlValue));
  }

  private Optional<PortfolioHolding> findWorstPerformer(List<PortfolioHolding> holdingList) {
    return holdingList.stream().min(Comparator.comparingDouble(PortfolioHolding::getPlValue));
  }
}
