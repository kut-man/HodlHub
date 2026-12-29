package com.example.hodlhub.service;

import static com.example.hodlhub.util.enums.TransactionType.BUY;
import static com.example.hodlhub.util.enums.TransactionType.SELL;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.enums.TransactionType;
import com.example.hodlhub.util.exceptions.NotEnoughCoinsException;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import com.example.hodlhub.util.exceptions.ResourceNotFoundException;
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

  @Test
  void delete_PurchaseThatLaterSaleNeeds_IsRefused() {
    TransactionRepository transactionRepository = mock();

    assertThatThrownBy(() ->
            deleteFirst(
                transactionRepository,
                transaction(BUY, 1, "2026-01-01"),
                transaction(SELL, 1, "2026-01-10")))
        .isInstanceOf(NotEnoughCoinsException.class);
    verify(transactionRepository, never()).delete(any());
  }

  @Test
  void delete_PurchaseThatNoSaleNeeds_IsDeleted() {
    TransactionRepository transactionRepository = mock();
    Transaction purchase = transaction(BUY, 1, "2026-01-01");

    deleteFirst(
        transactionRepository,
        purchase,
        transaction(BUY, 1, "2026-01-02"),
        transaction(SELL, 1, "2026-01-10"));

    verify(transactionRepository).delete(purchase);
  }

  @Test
  void delete_OtherUsersTransaction_IsRefused() {
    TransactionRepository transactionRepository = mock();
    when(transactionRepository.findById(1))
        .thenReturn(Optional.of(transaction(SELL, 1, "2026-01-01")));
    when(transactionRepository.findByIdAndPortfolioUserEmail(1, "test@example.com"))
        .thenReturn(Optional.empty());
    TransactionService service = new TransactionService(transactionRepository, null, null, null);

    assertThatThrownBy(() -> service.delete(1, "test@example.com"))
        .isInstanceOf(ResourceNotFoundException.class);
    verify(transactionRepository, never()).delete(any());
  }

  @Test
  void update_LessThanLaterSaleNeeds_IsRefused() {
    TransactionRepository transactionRepository = mock();

    assertThatThrownBy(() ->
            updateFirst(
                transactionRepository,
                0.5,
                transaction(BUY, 1, "2026-01-05"),
                transaction(SELL, 1, "2026-01-10")))
        .isInstanceOf(NotEnoughCoinsException.class);
    verify(transactionRepository, never()).save(any());
  }

  @Test
  void update_PurchaseAtSameTimeAsSale_IsSaved() {
    TransactionRepository transactionRepository = mock();

    updateFirst(
        transactionRepository,
        1,
        transaction(BUY, 1, "2026-01-05"),
        transaction(SELL, 1, "2026-01-05"));

    verify(transactionRepository).save(any());
  }

  @Test
  void update_AlreadyOversold_IsSaved() {
    TransactionRepository transactionRepository = mock();

    updateFirst(
        transactionRepository,
        1,
        transaction(BUY, 1, "2026-01-05"),
        transaction(SELL, 3, "2026-01-10"));

    verify(transactionRepository).save(any());
  }

  @Test
  void update_OtherUsersTransaction_IsRefused() {
    TransactionRepository transactionRepository = mock();
    when(transactionRepository.findByIdAndPortfolioUserEmail(1, "test@example.com"))
        .thenReturn(Optional.empty());
    TransactionService service = new TransactionService(transactionRepository, null, null, null);

    assertThatThrownBy(() -> service.update(1, inputOnJanuary5("buy", 1), "test@example.com"))
        .isInstanceOf(ResourceNotFoundException.class);
    verify(transactionRepository, never()).save(any());
  }

  @Test
  void getTransactions_OtherUsersPortfolio_IsRefused() {
    PortfolioService portfolioService = mock();
    UserService userService = mock();
    when(userService.getUser("test@example.com")).thenReturn(new User());
    when(portfolioService.getByIdAndUserId(anyInt(), anyInt())).thenReturn(Optional.empty());
    TransactionService service =
        new TransactionService(mock(), portfolioService, null, userService);

    assertThatThrownBy(() -> service.getTransactions(1, "test@example.com"))
        .isInstanceOf(PortfolioNotExistsException.class);
  }

  private static void updateFirst(
      TransactionRepository transactionRepository, double amount, Transaction... history) {
    for (int i = 0; i < history.length; i++) {
      history[i].setId(i + 1);
      history[i].setPortfolio(new Portfolio());
    }
    when(transactionRepository.findByIdAndPortfolioUserEmail(1, "test@example.com"))
        .thenReturn(Optional.of(history[0]));
    when(transactionRepository.findByPortfolioIdAndCoinOrderById(anyInt(), any()))
        .thenReturn(List.of(history));

    new TransactionService(transactionRepository, null, null, null)
        .update(1, inputOnJanuary5("buy", amount), "test@example.com");
  }

  private static void deleteFirst(
      TransactionRepository transactionRepository, Transaction... history) {
    history[0].setId(1);
    history[0].setPortfolio(new Portfolio());
    when(transactionRepository.findByIdAndPortfolioUserEmail(1, "test@example.com"))
        .thenReturn(Optional.of(history[0]));
    when(transactionRepository.findByPortfolioIdAndCoinOrderById(anyInt(), any()))
        .thenReturn(List.of(history));

    new TransactionService(transactionRepository, null, null, null).delete(1, "test@example.com");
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
        .create(inputOnJanuary5("sell", amount), "test@example.com");
  }

  private static TransactionInput inputOnJanuary5(String type, double amount) {
    return new TransactionInput(
        type,
        BigDecimal.valueOf(amount),
        "BTC",
        BigDecimal.TEN,
        1,
        "Mon Jan 05 2026 12:00:00 GMT+0000 (Coordinated Universal Time)");
  }

  private static Transaction transaction(TransactionType type, double amount, String day) {
    Transaction transaction = new Transaction();
    transaction.setTransactionType(type);
    transaction.setAmount(BigDecimal.valueOf(amount));
    transaction.setDate(OffsetDateTime.parse(day + "T12:00:00Z"));
    return transaction;
  }
}
