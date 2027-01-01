package com.example.hodlhub.service;

import static com.example.hodlhub.TestTransactions.transaction;
import static com.example.hodlhub.TestTransactions.with;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.hodlhub.model.PortfolioHolding;
import java.util.List;
import org.junit.jupiter.api.Test;

class PortfolioStatisticsServiceTest {

  @Test
  void getStatistics_MoneyThatMovedThroughUsdt_CountsOnce() {
    PortfolioHolding holding = new PortfolioHolding();
    holding.setPlValue(10);

    assertThat(
            new PortfolioStatisticsService()
                .getStatistics(
                    List.of(
                        transaction("USDT", 100, 100),
                        with(transaction("BTC", 1, 100), "USDT", -100, 100)),
                    List.of(holding))
                .getTotalPlPercentValue())
        .isEqualTo(10);
  }
}
