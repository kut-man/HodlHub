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
        position(
            transaction(BUY, "1", "100"),
            transaction(BUY, "1", "300"),
            transaction(SELL, "1", "250"));

    assertPosition(position, "1", "200", "400", "50");
  }

  @Test
  void calculatePositions_BuyAfterSell_LeavesOutSoldCoins() {
    PortfolioPosition position =
        position(
            transaction(BUY, "1", "100"),
            transaction(BUY, "1", "300"),
            transaction(SELL, "1", "250"),
            transaction(BUY, "1", "400"));

    assertPosition(position, "2", "600", "800", "50");
  }

  @Test
  void calculatePositions_SellAllOfSmallAmounts_LeavesExactlyZero() {
    PortfolioPosition position =
        position(
            transaction(BUY, "0.3", "100"),
            transaction(SELL, "0.1", "100"),
            transaction(SELL, "0.2", "100"));

    assertPosition(position, "0", "0", "30", "0");
  }

  private static void assertPosition(
      PortfolioPosition position,
      String amountHeld,
      String totalCost,
      String totalSpent,
      String realizedProfit) {
    assertThat(position.amountHeld()).isEqualByComparingTo(amountHeld);
    assertThat(position.totalCost()).isEqualByComparingTo(totalCost);
    assertThat(position.totalSpent()).isEqualByComparingTo(totalSpent);
    assertThat(position.realizedProfit()).isEqualByComparingTo(realizedProfit);
  }

  private PortfolioPosition position(Transaction... transactions) {
    return service.calculatePositions(List.of(transactions)).get("BTC");
  }

  private static Transaction transaction(TransactionType type, String amount, String price) {
    Coin coin = new Coin();
    coin.setTicker("BTC");
    Transaction transaction = new Transaction();
    transaction.setCoin(coin);
    transaction.setTransactionType(type);
    transaction.setAmount(new BigDecimal(amount));
    transaction.setPricePerCoin(new BigDecimal(price));
    return transaction;
  }
}
