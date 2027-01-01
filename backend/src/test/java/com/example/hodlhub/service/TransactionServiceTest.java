package com.example.hodlhub.service;

import static com.example.hodlhub.TestTransactions.transaction;
import static com.example.hodlhub.TestTransactions.with;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.hodlhub.TestTransactions;
import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.TransactionRepository;
import com.example.hodlhub.util.exceptions.NotEnoughCoinsException;
import com.example.hodlhub.util.exceptions.PortfolioNotExistsException;
import com.example.hodlhub.util.exceptions.ResourceNotFoundException;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

class TransactionServiceTest {
  private static final String EMAIL = "test@example.com";

  private final TransactionRepository transactionRepository = mock();
  private final PortfolioService portfolioService = mock();
  private final CoinService coinService = mock();
  private final UserService userService = mock();
  private final BinanceApiClient binanceApiClient = mock();
  private final TransactionService service =
      new TransactionService(
          transactionRepository, portfolioService, coinService, userService, binanceApiClient);

  @BeforeEach
  void setUp() {
    when(userService.getUser(anyString())).thenReturn(new User());
    when(portfolioService.getByIdAndUserId(anyInt(), anyInt()))
        .thenReturn(Optional.of(new Portfolio()));
    when(coinService.getCoinByTicker(anyString()))
        .thenAnswer(call -> TestTransactions.coin(call.getArgument(0)));
    when(binanceApiClient.fetchPriceAt(anyString(), any())).thenReturn(Optional.of(0.5));
  }

  @Test
  void create_PurchaseWithUsd_HasOneEntry() {
    service.create(input("buy", 2, "BTC", "USD"), EMAIL);

    assertThat(savedEntries()).containsExactly("BTC 2.0 for 20.0");
  }

  @Test
  void create_PurchaseWithCoin_TakesThatCoinForTheSameValue() {
    history(transaction("USDT", 20, 10, "2026-01-01"));

    service.create(input("buy", 2, "BTC", "USDT"), EMAIL);

    assertThat(savedEntries()).containsExactly("BTC 2.0 for 10.0", "USDT -20.0 for 10.0");
  }

  @Test
  void create_EnteredTotal_IsUsedInsteadOfThePrice() {
    service.create(input("buy", 3, "BTC", "USD", new BigDecimal("100")), EMAIL);

    assertThat(savedEntries()).containsExactly("BTC 3.0 for 100.0");
  }

  @Test
  void create_SaleForCoin_AddsThatCoinForTheSameValue() {
    history(transaction("BTC", 2, 10, "2026-01-01"));

    service.create(input("sell", 2, "BTC", "ETH"), EMAIL);

    assertThat(savedEntries()).containsExactly("BTC -2.0 for 10.0", "ETH 20.0 for 10.0");
  }

  @Test
  void create_NotEnoughOfTheCurrency_IsRefused() {
    history(transaction("USDT", 19, 10, "2026-01-01"));

    assertThatThrownBy(() -> service.create(input("buy", 2, "BTC", "USDT"), EMAIL))
        .isInstanceOf(NotEnoughCoinsException.class)
        .hasMessageContaining("enough USDT");
  }

  @Test
  void create_CoinWithItself_IsRefused() {
    assertThatThrownBy(() -> service.create(input("buy", 2, "BTC", "BTC"), EMAIL))
        .isInstanceOf(IllegalArgumentException.class);
  }

  @Test
  void create_SaleBeforePurchase_IsRefused() {
    history(transaction("BTC", 1, 10, "2026-01-10"));

    assertThatThrownBy(() -> service.create(input("sell", 1, "BTC", "USD"), EMAIL))
        .isInstanceOf(NotEnoughCoinsException.class);
  }

  @Test
  void create_SaleOfCoinsThatLaterSaleNeeds_IsRefused() {
    history(transaction("BTC", 1, 10, "2026-01-01"), transaction("BTC", -1, 10, "2026-01-10"));

    assertThatThrownBy(() -> service.create(input("sell", 1, "BTC", "USD"), EMAIL))
        .isInstanceOf(NotEnoughCoinsException.class);
  }

  @Test
  void create_SaleOfExactlyWhatIsLeft_IsSaved() {
    history(transaction("BTC", 0.3, 10, "2026-01-01"), transaction("BTC", -0.1, 10, "2026-01-02"));

    service.create(input("sell", 0.2, "BTC", "USD"), EMAIL);

    verify(transactionRepository).save(any());
  }

  @Test
  void delete_CoinsThatLaterTransactionNeeds_IsRefused() {
    history(
        transaction("USDT", 20, 20, "2026-01-01"),
        with(transaction("BTC", 1, 20, "2026-01-02"), "USDT", -20, 20));

    assertThatThrownBy(() -> service.delete(1, EMAIL)).isInstanceOf(NotEnoughCoinsException.class);
    verify(transactionRepository, never()).delete(any());
  }

  @Test
  void delete_CoinsThatNothingNeeds_IsDeleted() {
    Transaction purchase = transaction("BTC", 1, 10, "2026-01-01");
    history(
        purchase,
        transaction("BTC", 1, 10, "2026-01-02"),
        transaction("BTC", -1, 10, "2026-01-10"));

    service.delete(1, EMAIL);

    verify(transactionRepository).delete(purchase);
  }

  @Test
  void delete_OtherUsersTransaction_IsRefused() {
    when(transactionRepository.findById(1))
        .thenReturn(Optional.of(transaction("BTC", 1, 10, "2026-01-01")));

    assertThatThrownBy(() -> service.delete(1, EMAIL))
        .isInstanceOf(ResourceNotFoundException.class);
    verify(transactionRepository, never()).delete(any());
  }

  @Test
  void update_LessThanLaterSaleNeeds_IsRefused() {
    history(transaction("BTC", 1, 10, "2026-01-05"), transaction("BTC", -1, 10, "2026-01-10"));

    assertThatThrownBy(() -> service.update(1, input("buy", 0.5, "BTC", "USD"), EMAIL))
        .isInstanceOf(NotEnoughCoinsException.class);
    verify(transactionRepository, never()).save(any());
  }

  @Test
  void update_Trade_ReplacesBothEntries() {
    history(
        transaction("USDT", 100, 100, "2026-01-01"),
        with(transaction("BTC", 1, 10, "2026-01-05"), "USDT", -10, 10));

    service.update(2, input("buy", 3, "BTC", "USDT"), EMAIL);

    assertThat(savedEntries()).containsExactly("BTC 3.0 for 15.0", "USDT -30.0 for 15.0");
  }

  @Test
  void update_PurchaseAtSameTimeAsSale_IsSaved() {
    history(transaction("BTC", 1, 10, "2026-01-05"), transaction("BTC", -1, 10, "2026-01-05"));

    service.update(1, input("buy", 1, "BTC", "USD"), EMAIL);

    verify(transactionRepository).save(any());
  }

  @Test
  void update_AlreadyOversold_IsSaved() {
    history(transaction("BTC", 1, 10, "2026-01-05"), transaction("BTC", -3, 10, "2026-01-10"));

    service.update(1, input("buy", 1, "BTC", "USD"), EMAIL);

    verify(transactionRepository).save(any());
  }

  @Test
  void update_OtherUsersTransaction_IsRefused() {
    assertThatThrownBy(() -> service.update(1, input("buy", 1, "BTC", "USD"), EMAIL))
        .isInstanceOf(ResourceNotFoundException.class);
    verify(transactionRepository, never()).save(any());
  }

  @Test
  void getTransactions_OtherUsersPortfolio_IsRefused() {
    when(portfolioService.getByIdAndUserId(anyInt(), anyInt())).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.getTransactions(1, EMAIL))
        .isInstanceOf(PortfolioNotExistsException.class);
  }

  private void history(Transaction... history) {
    for (int i = 0; i < history.length; i++) {
      history[i].setId(i + 1);
      when(transactionRepository.findByIdAndPortfolioUserEmail(i + 1, EMAIL))
          .thenReturn(Optional.of(history[i]));
    }
    when(transactionRepository.findByPortfolioIdOrderByDateAscIdAsc(anyInt()))
        .thenReturn(List.of(history));
  }

  private List<String> savedEntries() {
    ArgumentCaptor<Transaction> saved = ArgumentCaptor.forClass(Transaction.class);
    verify(transactionRepository).save(saved.capture());
    return saved.getValue().getEntries().stream()
        .map(entry ->
            "%s %s for %s"
                .formatted(
                    entry.getCoin().getTicker(),
                    entry.getChange().doubleValue(),
                    entry.getValue().doubleValue()))
        .toList();
  }

  private static TransactionInput input(String type, double amount, String coin, String currency) {
    return input(type, amount, coin, currency, null);
  }

  private static TransactionInput input(
      String type, double amount, String coin, String currency, BigDecimal total) {
    return new TransactionInput(
        type,
        BigDecimal.valueOf(amount),
        coin,
        currency,
        BigDecimal.TEN,
        total,
        1,
        OffsetDateTime.parse("2026-01-05T12:00:00Z"));
  }
}
