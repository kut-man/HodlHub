package com.example.hodlhub.service;

import static com.example.hodlhub.util.enums.TransactionType.BUY;
import static com.example.hodlhub.util.enums.TransactionType.SELL;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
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
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class TransactionServiceTest {

  private static final ZoneId WARSAW = ZoneId.of("Europe/Warsaw");
  private static final DateTimeFormatter JAVASCRIPT_DATE =
      DateTimeFormatter.ofPattern("EEE MMM dd yyyy HH:mm:ss 'GMT'Z (zzzz)", Locale.ENGLISH);

  private final TransactionRepository transactionRepository = mock();
  private final PortfolioService portfolioService = mock();
  private final CoinService coinService = mock();
  private final UserService userService = mock();
  private final TransactionService service =
      new TransactionService(transactionRepository, portfolioService, coinService, userService);

  @BeforeEach
  void setUp() {
    when(userService.getUser("ann@test.dev")).thenReturn(new User());
    when(portfolioService.getByIdAndUserId(anyInt(), anyInt()))
        .thenReturn(Optional.of(new Portfolio()));
    Coin coin = new Coin();
    coin.setTicker("BTC");
    when(coinService.getCoinByTicker("BTC")).thenReturn(coin);
  }

  @Test
  void create_SellAllThatIsLeft_Saves() {
    givenHistory(transaction(BUY, "0.3", 1), transaction(SELL, "0.1", 2));

    sell("0.2", 3);

    verify(transactionRepository).save(any());
  }

  @Test
  void create_SellMoreThanHeld_IsRefused() {
    givenHistory(transaction(BUY, "1", 1));

    assertThatThrownBy(() -> sell("3", 2))
        .isInstanceOf(NotEnoughCoinsException.class)
        .hasMessage(
            "You had 1 BTC on Jan 2, 2026 at 12:00."
                + " Add the missing purchase first, or change the date.");
    verify(transactionRepository, never()).save(any());
  }

  @Test
  void create_SellBeforePurchase_IsRefused() {
    givenHistory(transaction(BUY, "1", 10));

    assertThatThrownBy(() -> sell("1", 3))
        .isInstanceOf(NotEnoughCoinsException.class)
        .hasMessageStartingWith("You had 0 BTC on Jan 3, 2026 at 12:00.");
  }

  @Test
  void create_SellCoinsThatLaterSaleNeeds_IsRefused() {
    givenHistory(transaction(BUY, "1", 1), transaction(SELL, "1", 10));

    assertThatThrownBy(() -> sell("1", 5))
        .isInstanceOf(NotEnoughCoinsException.class)
        .hasMessage(
            "You had 1 BTC on Jan 5, 2026 at 12:00, but you sold coins after that."
                + " You can sell at most 0 BTC on this date.");
  }

  private void givenHistory(Transaction... transactions) {
    when(transactionRepository.findByPortfolioIdAndCoin(anyInt(), any()))
        .thenReturn(List.of(transactions));
  }

  private void sell(String amount, int day) {
    service.create(
        new TransactionInput(
            "sell",
            new BigDecimal(amount),
            "BTC",
            BigDecimal.TEN,
            1,
            JAVASCRIPT_DATE.format(ZonedDateTime.of(2026, 1, day, 12, 0, 0, 0, WARSAW))),
        "ann@test.dev");
  }

  private static Transaction transaction(TransactionType type, String amount, int day) {
    Transaction transaction = new Transaction();
    transaction.setTransactionType(type);
    transaction.setAmount(new BigDecimal(amount));
    transaction.setDate(OffsetDateTime.parse("2026-01-%02dT12:00:00+01:00".formatted(day)));
    return transaction;
  }
}
