package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.PortfolioStatistics;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.enums.TransactionType;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

class PortfolioStatisticsServiceTest {

  @Test
  void getStatistics_CoinWithoutPrice_IsLeftOutOfProfitAndCost() {
    PortfolioStatistics statistics =
        new PortfolioStatisticsService()
            .getStatistics(
                List.of(purchase("BTC", 1000), purchase("OLD", 1000)),
                List.of(holding("BTC", 100.0), holding("OLD", null)));

    assertThat(statistics.getTotalPlPercentValue()).isEqualTo(10);
    assertThat(statistics.getWorstTicker()).isEqualTo("BTC");
  }

  private static Transaction purchase(String ticker, long price) {
    Coin coin = new Coin();
    coin.setTicker(ticker);
    Transaction transaction = new Transaction();
    transaction.setCoin(coin);
    transaction.setTransactionType(TransactionType.BUY);
    transaction.setAmount(BigDecimal.ONE);
    transaction.setPricePerCoin(BigDecimal.valueOf(price));
    return transaction;
  }

  private static PortfolioHolding holding(String ticker, Double plValue) {
    PortfolioHolding holding = new PortfolioHolding();
    holding.setTicker(ticker);
    holding.setPlValue(plValue);
    holding.setPlPercentValue(plValue);
    return holding;
  }
}
