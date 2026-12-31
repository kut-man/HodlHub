package com.example.hodlhub.service;

import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.TransactionEntry;
import java.math.BigDecimal;
import java.math.MathContext;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class PortfolioPositionService {
  private static final PortfolioPosition EMPTY =
      new PortfolioPosition(BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);

  /**
   * Expects the transactions in date order, because a sale depends on what was bought before it.
   */
  public Map<String, PortfolioPosition> calculatePositions(List<Transaction> transactions) {
    Map<String, PortfolioPosition> positionsByTicker = new HashMap<>();

    for (Transaction transaction : transactions) {
      for (TransactionEntry entry : transaction.getEntries()) {
        positionsByTicker.merge(
            entry.getCoin().getTicker(),
            add(EMPTY, entry),
            (position, ignored) -> add(position, entry));
      }
    }

    return positionsByTicker;
  }

  private static PortfolioPosition add(PortfolioPosition position, TransactionEntry entry) {
    BigDecimal amount = entry.getChange().abs();
    BigDecimal value = entry.getValue();
    if (entry.getChange().signum() > 0) {
      return new PortfolioPosition(
          position.amountHeld().add(amount),
          position.totalCost().add(value),
          position.totalSpent().add(value),
          position.realizedProfit());
    }
    if (position.amountHeld().signum() == 0) return position;

    // Cross out what was once paid for the coins that are gone.
    BigDecimal cost =
        position
            .totalCost()
            .multiply(amount)
            .divide(position.amountHeld(), MathContext.DECIMAL128)
            .stripTrailingZeros();
    return new PortfolioPosition(
        position.amountHeld().subtract(amount),
        position.totalCost().subtract(cost),
        position.totalSpent(),
        position.realizedProfit().add(value).subtract(cost));
  }
}
