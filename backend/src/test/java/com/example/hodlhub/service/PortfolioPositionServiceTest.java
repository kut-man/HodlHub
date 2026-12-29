package com.example.hodlhub.service;

import static com.example.hodlhub.util.enums.TransactionType.BUY;
import static com.example.hodlhub.util.enums.TransactionType.SELL;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.enums.TransactionType;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

class PortfolioPositionServiceTest {

  private final PortfolioPositionService service = new PortfolioPositionService();

  @Test
  void calculatePositions_Sell_KeepsAveragePrice() {
    PortfolioPosition position =
        position(transaction(BUY, 1, 100), transaction(BUY, 1, 300), transaction(SELL, 1, 250));

    assertThat(position).isEqualTo(expected(1, 200, 400, 50));
  }

  @Test
  void calculatePositions_BuyAfterSell_LeavesOutSoldCoins() {
    PortfolioPosition position =
        position(
            transaction(BUY, 1, 100),
            transaction(BUY, 1, 300),
            transaction(SELL, 1, 250),
            transaction(BUY, 1, 400));

    assertThat(position).isEqualTo(expected(2, 600, 800, 50));
  }

  private static PortfolioPosition expected(
      long amountHeld, long totalCost, long totalSpent, long realizedProfit) {
    return new PortfolioPosition(
        BigDecimal.valueOf(amountHeld),
        BigDecimal.valueOf(totalCost),
        BigDecimal.valueOf(totalSpent),
        BigDecimal.valueOf(realizedProfit));
  }

  private PortfolioPosition position(Transaction... transactions) {
    return service.calculatePositions(List.of(transactions)).get("BTC");
  }

  private static Transaction transaction(TransactionType type, long amount, long price) {
    Coin coin = new Coin();
    coin.setTicker("BTC");
    Transaction transaction = new Transaction();
    transaction.setCoin(coin);
    transaction.setTransactionType(type);
    transaction.setAmount(BigDecimal.valueOf(amount));
    transaction.setPricePerCoin(BigDecimal.valueOf(price));
    return transaction;
  }
}
