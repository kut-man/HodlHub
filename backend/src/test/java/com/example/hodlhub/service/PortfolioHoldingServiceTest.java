package com.example.hodlhub.service;

import static com.example.hodlhub.util.enums.TransactionType.BUY;
import static com.example.hodlhub.util.enums.TransactionType.SELL;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import com.example.hodlhub.util.enums.TransactionType;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import org.junit.jupiter.api.Test;

class PortfolioHoldingServiceTest {

  @Test
  void getHoldings_SoldCoin_StaysWithItsProfit() {
    TransactionRepository transactionRepository = mock();
    BinanceApiClient binanceApiClient = mock();
    CoinNetAmountProjection netAmount = mock();
    when(netAmount.getCoinTicker()).thenReturn("BTC");
    when(netAmount.getCoinName()).thenReturn("Bitcoin");
    when(netAmount.getNetAmount()).thenReturn(0.0);
    when(transactionRepository.findNetAmountsByPortfolio(anyInt())).thenReturn(List.of(netAmount));
    when(transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(anyInt()))
        .thenReturn(List.of(transaction(BUY, 1000), transaction(SELL, 1500)));
    when(binanceApiClient.fetchHistoricalPrices(anyString(), anyString(), anyInt()))
        .thenReturn(new TreeMap<>(Map.of(LocalDateTime.now(), 3000.0)));
    PortfolioHoldingService service =
        spy(
            new PortfolioHoldingService(
                null, transactionRepository, binanceApiClient, new PortfolioPositionService()));
    doReturn(Map.of("BTCUSDT", 3000.0)).when(service).fetchPricesForTickers(any());

    List<PortfolioHolding> holdings = service.getHoldings(new Portfolio());

    assertThat(holdings).hasSize(1);
    assertThat(holdings.getFirst().getName()).isEqualTo("Bitcoin");
    assertThat(holdings.getFirst().getQuantity()).isZero();
    assertThat(holdings.getFirst().getPlValue()).isEqualTo(500);
    assertThat(holdings.getFirst().getPlPercentValue()).isEqualTo(50);
  }

  private static Transaction transaction(TransactionType type, long price) {
    Coin coin = new Coin();
    coin.setTicker("BTC");
    Transaction transaction = new Transaction();
    transaction.setCoin(coin);
    transaction.setTransactionType(type);
    transaction.setAmount(BigDecimal.ONE);
    transaction.setPricePerCoin(BigDecimal.valueOf(price));
    return transaction;
  }
}
