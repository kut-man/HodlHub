package com.example.hodlhub.service;

import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.PortfolioStatistics;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.enums.TransactionType;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

@Service
public class PortfolioStatisticsService {

  public PortfolioStatistics getStatistics(
      List<Transaction> transactions, List<PortfolioHolding> holdingList) {
    PortfolioStatistics statistic = new PortfolioStatistics();
    double totalPlValue = calculateTotalPlValue(holdingList);
    statistic.setTotalPlValue(totalPlValue);
    double allTotalBuySpent = calculateCostBasis(transactions);
    statistic.setAllTotalBuySpent(allTotalBuySpent);
    if (allTotalBuySpent != 0) {
      double totalPlPercentValue = (totalPlValue / allTotalBuySpent) * 100;
      statistic.setTotalPlPercentValue(totalPlPercentValue);
    } else {
      statistic.setTotalPlPercentValue(0);
    }

    PortfolioHolding bestPerformer = findBestPerformer(holdingList).orElse(new PortfolioHolding());
    PortfolioHolding worstPerformer =
        findWorstPerformer(holdingList).orElse(new PortfolioHolding());

    statistic.setBestName(bestPerformer.getName());
    statistic.setBestTicker(bestPerformer.getTicker());
    statistic.setBestPlValue(bestPerformer.getPlValue());
    statistic.setBestPlPercentValue(bestPerformer.getPlPercentValue());

    statistic.setWorstName(worstPerformer.getName());
    statistic.setWorstTicker(worstPerformer.getTicker());
    statistic.setWorstPlValue(worstPerformer.getPlValue());
    statistic.setWorstPlPercentValue(worstPerformer.getPlPercentValue());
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
