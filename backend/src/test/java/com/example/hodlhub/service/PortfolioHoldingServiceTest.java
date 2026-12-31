package com.example.hodlhub.service;

import static com.example.hodlhub.TestTransactions.transaction;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class PortfolioHoldingServiceTest {

  @Test
  void getHoldings_SoldCoin_StaysWithItsProfit() {
    TransactionRepository transactionRepository = mock();
    CoinPriceService coinPriceService = mock();
    CoinNetAmountProjection netAmount = mock();
    when(netAmount.getCoinTicker()).thenReturn("BTC");
    when(netAmount.getCoinName()).thenReturn("Bitcoin");
    when(netAmount.getNetAmount()).thenReturn(0.0);
    when(transactionRepository.findNetAmountsByPortfolio(anyInt())).thenReturn(List.of(netAmount));
    when(transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(anyInt()))
        .thenReturn(List.of(transaction("BTC", 1, 1000), transaction("BTC", -1, 1500)));
    when(coinPriceService.getPrices()).thenReturn(Map.of("BTC", new CoinPrice(3000, 1, 24, 7)));
    PortfolioHoldingService service =
        new PortfolioHoldingService(
            transactionRepository, coinPriceService, new PortfolioPositionService());

    List<PortfolioHolding> holdings = service.getHoldings(new Portfolio());

    assertThat(holdings).hasSize(1);
    assertThat(holdings.getFirst().getName()).isEqualTo("Bitcoin");
    assertThat(holdings.getFirst().getQuantity()).isZero();
    assertThat(holdings.getFirst().getPlValue()).isEqualTo(500);
    assertThat(holdings.getFirst().getPlPercentValue()).isEqualTo(50);
    assertThat(holdings.getFirst().getOneHourChangePercent()).isEqualTo(1);
    assertThat(holdings.getFirst().getYesterdayChangePercent()).isEqualTo(24);
    assertThat(holdings.getFirst().getSevenDaysChangePercent()).isEqualTo(7);
  }

  @Test
  void getHoldings_SeveralCoins_MostValuableFirst() {
    TransactionRepository transactionRepository = mock();
    CoinPriceService coinPriceService = mock();
    List<CoinNetAmountProjection> netAmounts = List.of(netAmount("SOL"), netAmount("BTC"));
    when(transactionRepository.findNetAmountsByPortfolio(anyInt())).thenReturn(netAmounts);
    when(transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(anyInt()))
        .thenReturn(List.of(transaction("SOL", 1, 50), transaction("BTC", 1, 1000)));
    when(coinPriceService.getPrices())
        .thenReturn(Map.of("SOL", new CoinPrice(60, 0, 0, 0), "BTC", new CoinPrice(3000, 0, 0, 0)));
    PortfolioHoldingService service =
        new PortfolioHoldingService(
            transactionRepository, coinPriceService, new PortfolioPositionService());

    assertThat(service.getHoldings(new Portfolio()))
        .extracting(PortfolioHolding::getTicker)
        .containsExactly("BTC", "SOL");
  }

  private static CoinNetAmountProjection netAmount(String ticker) {
    CoinNetAmountProjection netAmount = mock();
    when(netAmount.getCoinTicker()).thenReturn(ticker);
    when(netAmount.getNetAmount()).thenReturn(1.0);
    return netAmount;
  }
}
