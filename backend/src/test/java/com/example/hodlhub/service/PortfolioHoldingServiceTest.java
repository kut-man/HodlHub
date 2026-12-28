package com.example.hodlhub.service;

import static com.example.hodlhub.util.enums.TransactionType.BUY;
import static com.example.hodlhub.util.enums.TransactionType.SELL;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.CoinNetAmountProjection;
import com.example.hodlhub.util.enums.TransactionType;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class PortfolioHoldingServiceTest {

  private static final List<Transaction> BUY_SELL_BUY =
      List.of(
          transaction(BUY, 1, 100),
          transaction(BUY, 1, 300),
          transaction(SELL, 1, 250),
          transaction(BUY, 1, 400));

  private final PortfolioHoldingService service = new PortfolioHoldingService(null, null, null);

  @Test
  void calculateAverageCostBasis_BuyAfterSell_LeavesOutSoldCoins() {
    assertThat(service.calculateAverageCostBasis(BUY_SELL_BUY, "BTC")).isEqualTo(300);
  }

  @Test
  void profit_BuyAfterSell_EqualsMoneyOutPlusValueMinusMoneyIn() {
    CoinNetAmountProjection held = mock();
    when(held.getCoinTicker()).thenReturn("BTC");
    when(held.getNetAmount()).thenReturn(2.0);

    double realized = service.calculateRealizedProfit(BUY_SELL_BUY).get("BTC");
    double unrealized =
        service
            .calculateUnrealizedProfit(BUY_SELL_BUY, List.of(held), Map.of("BTCUSDT", 400.0))
            .get("BTC");

    assertThat(realized).isEqualTo(50);
    assertThat(realized + unrealized).isEqualTo(250 + 2 * 400 - (100 + 300 + 400));
  }

  private static Transaction transaction(TransactionType type, double amount, float price) {
    Coin coin = new Coin();
    coin.setTicker("BTC");
    Transaction transaction = new Transaction();
    transaction.setCoin(coin);
    transaction.setTransactionType(type);
    transaction.setAmount(amount);
    transaction.setPricePerCoin(price);
    return transaction;
  }
}
