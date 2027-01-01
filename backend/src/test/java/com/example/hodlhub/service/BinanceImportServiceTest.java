package com.example.hodlhub.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.hodlhub.TestTransactions;
import com.example.hodlhub.dto.response.PortfolioImportResponse;
import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.model.User;
import com.example.hodlhub.repository.PortfolioRepository;
import com.example.hodlhub.repository.TransactionRepository;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.MockitoAnnotations;

class BinanceImportServiceTest {
  private static final String HEADER = "User ID,Time,Account,Operation,Coin,Change,Remark\n";

  private final TransactionRepository transactionRepository = mock();
  private final CoinService coinService = mock();
  private final UserService userService = mock();
  private final BinanceApiClient binanceApiClient = mock();
  private final BinanceImportService service =
      new BinanceImportService(
          mock(PortfolioRepository.class),
          transactionRepository,
          new PortfolioPositionService(),
          coinService,
          userService,
          binanceApiClient);

  @Captor private ArgumentCaptor<List<Transaction>> saved;

  @BeforeEach
  void setUp() {
    MockitoAnnotations.openMocks(this);
    List<Coin> coins = Stream.of("USDT", "SOL", "ADA").map(TestTransactions::coin).toList();
    when(coinService.getCoins()).thenReturn(coins);
    when(binanceApiClient.fetchPriceAt(anyString(), any())).thenReturn(Optional.of(0.5));
    when(userService.getUser(anyString())).thenReturn(new User());
  }

  @Test
  void importRecords_Trade_HasBothCoinsAfterTheFee() {
    assertThat(
            importRows(
                """
                1,2024-01-17 06:34:36,Spot,Transaction Buy,SOL,0.5,
                1,2024-01-17 06:34:36,Spot,Transaction Fee,SOL,-0.1,
                1,2024-01-17 06:34:36,Spot,Transaction Spend,USDT,-20,
                1,2024-06-23 17:28:01,Spot,Transaction Fee,USDT,-2,
                1,2024-06-23 17:28:01,Spot,Transaction Sold,SOL,-0.4,
                1,2024-06-23 17:28:01,Spot,Transaction Revenue,USDT,22,
                """))
        .containsExactly("SOL 0.4 for 10, USDT -20 for 10", "SOL -0.4 for 10, USDT 20 for 10");
  }

  @Test
  void importRecords_FeeInThirdCoin_IsPartOfThePrice() {
    assertThat(
            importRows(
                """
                1,2024-01-17 06:34:36,Spot,Transaction Fee,ADA,-2,
                1,2024-01-17 06:34:36,Spot,Transaction Buy,SOL,1,
                1,2024-01-17 06:34:36,Spot,Transaction Spend,USDT,-20,
                """))
        .containsExactly("SOL 1 for 11, USDT -20 for 10, ADA -2 for 1");
  }

  @Test
  void importRecords_CardPayment_CostsWhatTheCardWasCharged() {
    assertThat(
            importRows(
                """
                1,2024-02-06 16:12:08,Spot,Fiat OCBS - Add Fiat and Fees,USD,60,
                1,2024-02-06 16:12:09,Spot,Buy Crypto With Card,USD,-60,Ref - 1
                1,2024-02-06 16:12:09,Spot,Buy Crypto With Card,USDT,50,Ref - 1
                """))
        .containsExactly("USDT 50 for 60");
  }

  @Test
  void importRecords_Futures_BecomeOneResultPerMonth() {
    assertThat(
            importRows(
                """
                1,2024-07-15 23:20:25,USD-M Futures,Realized Profit and Loss,USDT,5,
                1,2024-07-16 23:20:25,USD-M Futures,Fee,USDT,-1,
                1,2024-08-16 08:00:00,USD-M Futures,Funding Fee,USDT,-3,
                1,2024-08-16 09:00:00,USD-M Futures,Transfer Between Spot and UM Futures,USDT,-1,
                1,2024-08-16 09:00:00,Spot,Transfer Between Spot and UM Futures,USDT,1,
                """))
        .containsExactly("USDT 4 for 0", "USDT -3 for 0");
  }

  @Test
  void importRecords_FuturesProfitThatIsSpent_ComesFirst() {
    assertThat(
            importRows(
                """
                1,2024-07-15 23:20:25,USD-M Futures,Realized Profit and Loss,USDT,5,
                1,2024-07-16 10:00:00,Spot,Transaction Buy,SOL,1,
                1,2024-07-16 10:00:00,Spot,Transaction Spend,USDT,-5,
                1,2024-07-17 23:20:25,USD-M Futures,Fee,USDT,-1,
                """))
        .containsExactly("USDT 5 for 0", "SOL 1 for 2.5, USDT -5 for 2.5", "USDT -1 for 0");
  }

  @Test
  void importRecords_RewardAndWithdrawal_AreFreeAndWithoutProfit() {
    assertThat(
            importRows(
                """
                1,2024-02-07 06:30:25,Spot,Transaction Buy,ADA,10,
                1,2024-02-07 06:30:25,Spot,Transaction Spend,USDT,-60,
                1,2024-09-06 04:21:23,Spot,Simple Earn Flexible Interest,ADA,5,
                1,2024-11-02 20:49:47,Spot,Withdraw,ADA,-15,
                """))
        .containsExactly("ADA 10 for 30, USDT -60 for 30", "ADA 5 for 0", "ADA -15 for 30");
  }

  @Test
  void importRecords_Preview_ShowsSkippedRowsAndSavesNothing() {
    PortfolioImportResponse preview =
        service.importRecords(
            HEADER
                + """
                1,2024-10-07 08:14:19,Funding,P2P Trading,USDT,10,1
                1,2024-10-08 08:14:19,Spot,Something New,USDT,10,
                1,2024-10-09 08:14:19,Spot,Deposit,XYZ,10,
                """,
            "",
            true,
            "test@example.com");

    assertThat(preview.portfolioId()).isNull();
    assertThat(preview.transactionCount()).isEqualTo(1);
    assertThat(preview.skippedRows()).isEqualTo(Map.of("Something New", 1, "XYZ", 1));
    verify(transactionRepository, never()).saveAll(any());
  }

  @Test
  void importRecords_TimeZoneInFileName_IsUsed() {
    String rows = HEADER + "1,2024-10-07 08:14:19,Funding,P2P Trading,USDT,10,1\n";

    assertThat(importedTime(rows, "History-202612310022(UTC+1).csv"))
        .isEqualTo("2024-10-07T07:14:19Z");
    assertThat(importedTime(rows, "History(UTC-3).csv")).isEqualTo("2024-10-07T11:14:19Z");
    assertThat(importedTime(rows, "History(UTC+5_30).csv")).isEqualTo("2024-10-07T02:44:19Z");
    assertThat(importedTime(rows, "renamed.csv")).isEqualTo("2024-10-07T08:14:19Z");
  }

  @Test
  void importRecords_OtherFile_IsRefused() {
    assertThatThrownBy(() -> service.importRecords("a,b\n1,2", "", true, "test@example.com"))
        .isInstanceOf(IllegalArgumentException.class)
        .hasMessageContaining("Transaction Records");
  }

  private String importedTime(String csv, String fileName) {
    return service.importRecords(csv, fileName, true, "test@example.com").firstDate().toString();
  }

  private List<String> importRows(String rows) {
    service.importRecords(HEADER + rows, "", false, "test@example.com");
    verify(transactionRepository).saveAll(saved.capture());
    return saved.getValue().stream()
        .map(transaction ->
            transaction.getEntries().stream()
                .map(entry ->
                    "%s %s for %s"
                        .formatted(
                            entry.getCoin().getTicker(),
                            entry.getChange().toPlainString(),
                            entry.getValue().stripTrailingZeros().toPlainString()))
                .collect(Collectors.joining(", ")))
        .toList();
  }
}
