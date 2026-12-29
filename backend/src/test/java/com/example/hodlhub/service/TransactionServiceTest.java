package com.example.hodlhub.service;

import static com.example.hodlhub.util.enums.TransactionType.BUY;
import static com.example.hodlhub.util.enums.TransactionType.SELL;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.enums.TransactionType;
import com.example.hodlhub.util.exceptions.NotEnoughCoinsException;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class TransactionServiceTest {

  @Test
  void create_SellBeforePurchase_IsRefused() {
    assertThatThrownBy(() -> sellOnJanuary5(1, transaction(BUY, 1, "2026-01-10")))
        .isInstanceOf(NotEnoughCoinsException.class);
  }

  @Test
  void create_SellCoinsThatLaterSaleNeeds_IsRefused() {
    assertThatThrownBy(() ->
            sellOnJanuary5(
                1, transaction(BUY, 1, "2026-01-01"), transaction(SELL, 1, "2026-01-10")))
        .isInstanceOf(NotEnoughCoinsException.class);
  }

  @Test
  void create_SellExactlyWhatIsLeft_IsAccepted() {
    assertThatCode(() ->
            sellOnJanuary5(
                0.2, transaction(BUY, 0.3, "2026-01-01"), transaction(SELL, 0.1, "2026-01-02")))
        .doesNotThrowAnyException();
  }

  private static void sellOnJanuary5(double amount, Transaction... history) {
    TransactionRepository transactionRepository = mock();
    PortfolioService portfolioService = mock();
    CoinService coinService = mock();
    UserService userService = mock();
    when(transactionRepository.findByPortfolioIdAndCoinOrderById(anyInt(), any()))
        .thenReturn(List.of(history));
    when(portfolioService.getByIdAndUserId(anyInt(), anyInt()))
        .thenReturn(Optional.of(new Portfolio()));
    when(coinService.getCoinByTicker(anyString())).thenReturn(new Coin());
    when(userService.getUser(anyString())).thenReturn(new User());

    new TransactionService(transactionRepository, portfolioService, coinService, userService)
        .create(
            new TransactionInput(
                "sell",
                BigDecimal.valueOf(amount),
                "BTC",
                BigDecimal.TEN,
                1,
                "Mon Jan 05 2026 12:00:00 GMT+0000 (Coordinated Universal Time)"),
            "test@example.com");
  }

  private static Transaction transaction(TransactionType type, double amount, String day) {
    Transaction transaction = new Transaction();
    transaction.setTransactionType(type);
    transaction.setAmount(BigDecimal.valueOf(amount));
    transaction.setDate(OffsetDateTime.parse(day + "T12:00:00Z"));
    return transaction;
  }
}
