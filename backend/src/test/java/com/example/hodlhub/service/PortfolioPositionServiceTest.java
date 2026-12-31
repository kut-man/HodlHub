package com.example.hodlhub.service;

import static com.example.hodlhub.TestTransactions.transaction;
import static com.example.hodlhub.TestTransactions.with;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.hodlhub.model.PortfolioPosition;
import com.example.hodlhub.model.Transaction;
import java.util.List;
import org.junit.jupiter.api.Test;

class PortfolioPositionServiceTest {

  private final PortfolioPositionService service = new PortfolioPositionService();

  @Test
  void calculatePositions_Sell_KeepsAveragePrice() {
    assertPosition(
        "BTC",
        List.of(
            transaction("BTC", 1, 100), transaction("BTC", 1, 300), transaction("BTC", -1, 250)),
        1,
        200,
        400,
        50);
  }

  @Test
  void calculatePositions_BuyAfterSell_LeavesOutSoldCoins() {
    assertPosition(
        "BTC",
        List.of(
            transaction("BTC", 1, 100),
            transaction("BTC", 1, 300),
            transaction("BTC", -1, 250),
            transaction("BTC", 1, 400)),
        2,
        600,
        800,
        50);
  }

  @Test
  void calculatePositions_Swap_IsProfitOfTheCoinThatWasGiven() {
    List<Transaction> transactions =
        List.of(transaction("ETH", 1, 100), with(transaction("BTC", 2, 150), "ETH", -1, 150));

    assertPosition("ETH", transactions, 0, 0, 100, 50);
    assertPosition("BTC", transactions, 2, 150, 150, 0);
  }

  private void assertPosition(
      String ticker,
      List<Transaction> transactions,
      double amountHeld,
      double totalCost,
      double totalSpent,
      double realizedProfit) {
    PortfolioPosition position = service.calculatePositions(transactions).get(ticker);
    assertThat(position.amountHeld()).isEqualByComparingTo(String.valueOf(amountHeld));
    assertThat(position.totalCost()).isEqualByComparingTo(String.valueOf(totalCost));
    assertThat(position.totalSpent()).isEqualByComparingTo(String.valueOf(totalSpent));
    assertThat(position.realizedProfit()).isEqualByComparingTo(String.valueOf(realizedProfit));
  }
}
