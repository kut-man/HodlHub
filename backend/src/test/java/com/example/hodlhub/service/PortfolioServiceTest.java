package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.CoinNetAmountProjection;
import com.example.hodlhub.util.exceptions.PricesUnavailableException;
import java.util.List;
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
            null, transactionRepository, null, userService, null, null, coinPriceService);

    assertThat(service.getPortfolios("test@example.com"))
        .singleElement()
        .extracting(Portfolio::getTotalAmount)
        .isNull();
  }
}
