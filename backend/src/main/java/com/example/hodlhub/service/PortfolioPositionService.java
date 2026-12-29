package com.example.hodlhub.service;

import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.enums.TransactionType;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class PortfolioPositionService {

  /**
   * Expects the transactions in date order, because a sale depends on what was bought before it.
   */
  public Map<String, PortfolioPosition> calculatePositions(List<Transaction> transactions) {
    Map<String, PortfolioPosition> positionsByTicker = new HashMap<>();

    for (Transaction transaction : transactions) {
      String ticker = transaction.getCoin().getTicker();
      PortfolioPosition position =
          positionsByTicker.getOrDefault(ticker, new PortfolioPosition(0, 0, 0, 0));

      double amountHeld = position.amountHeld();
      double totalCost = position.totalCost();
      double totalSpent = position.totalSpent();
      double realizedProfit = position.realizedProfit();

      if (transaction.getTransactionType() == TransactionType.BUY) {
        double moneySpent = transaction.getPricePerCoin() * transaction.getAmount();
        totalCost += moneySpent;
        totalSpent += moneySpent;
        amountHeld += transaction.getAmount();
      } else if (amountHeld > 0) {
        double amountSold = Math.min(transaction.getAmount(), amountHeld);
        double averagePricePaid = totalCost / amountHeld;
        realizedProfit += (transaction.getPricePerCoin() - averagePricePaid) * amountSold;
        // Cross out what I once paid for the coins I no longer have.
        totalCost -= averagePricePaid * amountSold;
        amountHeld -= amountSold;
      }

      positionsByTicker.put(
          ticker, new PortfolioPosition(amountHeld, totalCost, totalSpent, realizedProfit));
    }

    return positionsByTicker;
  }
}
