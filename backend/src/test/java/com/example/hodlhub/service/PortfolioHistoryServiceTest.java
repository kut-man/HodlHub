package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.dto.response.PortfolioHistoryPoint;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.CoinPrice;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.enums.TransactionType;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import org.junit.jupiter.api.Test;

class PortfolioHistoryServiceTest {

  @Test
  void getPortfolioHistory_PurchaseInOtherTimeZone_CountsFromItsMoment() {
    Coin coin = new Coin();
    coin.setTicker("BTC");
    Transaction purchase = new Transaction();
    purchase.setTransactionType(TransactionType.BUY);
    purchase.setCoin(coin);
    purchase.setAmount(BigDecimal.ONE);
    purchase.setDate(OffsetDateTime.now(ZoneOffset.ofHours(14)).minusMinutes(90));

    TransactionRepository transactionRepository = mock();
    UserService userService = mock();
    PortfolioService portfolioService = mock();
    CoinPriceService coinPriceService = mock();
    BinanceApiClient binanceApiClient = mock();
    when(coinPriceService.getPrices()).thenReturn(Map.of("BTC", new CoinPrice(100, 0, 0, 0)));
    when(userService.getUser(anyString())).thenReturn(new User());
    when(portfolioService.getByIdAndUserId(anyInt(), anyInt()))
        .thenReturn(Optional.of(new Portfolio()));
    when(transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(anyInt()))
        .thenReturn(List.of(purchase));
    when(binanceApiClient.fetchHistoricalPrices(anyString(), anyString(), any(), any()))
        .thenReturn(new TreeMap<>(Map.of(Instant.EPOCH, 100.0)));

    List<PortfolioHistoryPoint> history =
        new PortfolioHistoryService(
                transactionRepository,
                userService,
                portfolioService,
                coinPriceService,
                binanceApiClient)
            .getPortfolioHistory(1, "test@example.com", "1h");

    assertThat(history.subList(history.size() - 3, history.size()))
        .extracting(PortfolioHistoryPoint::value)
        .containsExactly(0.0, 100.0, 100.0);
  }
}
