package com.example.hodlhub.service;

import static com.example.hodlhub.TestTransactions.transaction;
import static com.example.hodlhub.TestTransactions.with;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.PortfolioRepository;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class PortfolioServiceTest {

  @Test
  void getPortfolios_PricesUnavailable_ReturnsThemWithoutTotal() {
    TransactionRepository transactionRepository = mock();
    UserService userService = mock();
    CoinPriceService coinPriceService = mock();
    CoinNetAmountProjection netAmount = mock();
    User user = new User();
    user.setPortfolioList(List.of(new Portfolio()));
    when(userService.getUser("test@example.com")).thenReturn(user);
    when(transactionRepository.findNetAmountsByPortfolio(anyInt())).thenReturn(List.of(netAmount));
    when(coinPriceService.getPrices()).thenThrow(new PricesUnavailableException());
    PortfolioService service =
        new PortfolioService(
            null, transactionRepository, userService, null, null, coinPriceService);

    assertThat(service.getPortfolios("test@example.com"))
        .singleElement()
        .extracting(Portfolio::getTotalAmount)
        .isNull();
  }

  @Test
  void deleteHolding_TradedCoin_KeepsWhatItWasTradedWith() {
    TransactionRepository transactionRepository = mock();
    PortfolioRepository portfolioRepository = mock();
    User user = new User();
    user.setEmail("test@example.com");
    Portfolio portfolio = new Portfolio();
    portfolio.setUser(user);
    Transaction reward = transaction("ETH", 1, 0);
    Transaction trade = with(transaction("ETH", 1, 100), "USDT", -100, 100);
    when(portfolioRepository.findById(1)).thenReturn(Optional.of(portfolio));
    when(transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(1))
        .thenReturn(List.of(reward, trade));

    new PortfolioService(portfolioRepository, transactionRepository, null, null, null, null)
        .deleteHolding(1, "ETH", "test@example.com");

    verify(transactionRepository).deleteAll(List.of(reward));
    assertThat(trade.getEntries())
        .singleElement()
        .extracting(entry -> entry.getCoin().getTicker())
        .isEqualTo("USDT");
  }
}
