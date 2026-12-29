package com.example.hodlhub.service;

import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.enums.TransactionType;
import java.math.BigDecimal;
import java.math.MathContext;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class PortfolioPositionService {
  private static final PortfolioPosition EMPTY_POSITION =
      new PortfolioPosition(BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);

  /**
   * Expects the transactions in date order, because a sale depends on what was bought before it.
   */
  public Map<String, PortfolioPosition> calculatePositions(List<Transaction> transactions) {
    Map<String, PortfolioPosition> positionsByTicker = new HashMap<>();

    for (Transaction transaction : transactions) {
      String ticker = transaction.getCoin().getTicker();
      PortfolioPosition position = positionsByTicker.getOrDefault(ticker, EMPTY_POSITION);

      BigDecimal amount = transaction.getAmount();
      BigDecimal price = transaction.getPricePerCoin();
      BigDecimal amountHeld = position.amountHeld();
      BigDecimal totalCost = position.totalCost();
      BigDecimal totalSpent = position.totalSpent();
      BigDecimal realizedProfit = position.realizedProfit();

      if (transaction.getTransactionType() == TransactionType.BUY) {
        BigDecimal moneySpent = price.multiply(amount);
        totalCost = totalCost.add(moneySpent);
        totalSpent = totalSpent.add(moneySpent);
        amountHeld = amountHeld.add(amount);
      } else if (amountHeld.signum() > 0) {
        BigDecimal amountSold = amount.min(amountHeld);
        BigDecimal averagePricePaid = totalCost.divide(amountHeld, MathContext.DECIMAL128);
        realizedProfit = realizedProfit.add(price.subtract(averagePricePaid).multiply(amountSold));
        // Cross out what I once paid for the coins I no longer have.
        totalCost = totalCost.subtract(averagePricePaid.multiply(amountSold));
        amountHeld = amountHeld.subtract(amountSold);
      }

      positionsByTicker.put(
          ticker, new PortfolioPosition(amountHeld, totalCost, totalSpent, realizedProfit));
    }

    return positionsByTicker;
  }
}
