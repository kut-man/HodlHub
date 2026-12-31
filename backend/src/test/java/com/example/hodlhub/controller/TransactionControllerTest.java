package com.example.hodlhub.controller;

import static com.example.hodlhub.TestTransactions.coin;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.service.TransactionService;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(TransactionController.class)
class TransactionControllerTest extends ControllerTest {

  @MockitoBean private TransactionService transactionService;

  @Test
  void createTransaction_InvalidInput_ReturnsBadRequest() throws Exception {
    mockMvc
        .perform(
            post("/transaction")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
        .andExpect(status().isBadRequest());

    verifyNoInteractions(transactionService);
  }

  @Test
  void createTransaction_UnreadableDate_ReturnsMessageForUser() throws Exception {
    mockMvc
        .perform(
            post("/transaction")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"date\": \"Thu Oct 01 2026 11:30:00 GMT+0200\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(
            jsonPath("$.message")
                .value("We couldn't read your request. Please reload the page and try again."));

    verifyNoInteractions(transactionService);
  }

  @Test
  void createTransaction_FutureDate_ReturnsItsMessage() throws Exception {
    mockMvc
        .perform(
            post("/transaction")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "transactionType": "buy",
                      "amount": "1",
                      "coin": "BTC",
                      "currency": "USD",
                      "pricePerCoin": "1",
                      "portfolioId": 1,
                      "date": "2999-01-01T00:00:00.000Z"
                    }
                    """))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors[0].message").value("Transaction date is in the future!"));

    verifyNoInteractions(transactionService);
  }

  @Test
  void getTransactions_LongAndTinyNumbers_AreSentAsExactText() throws Exception {
    Transaction transaction = new Transaction();
    BigDecimal amount = new BigDecimal("12345678901.1234574");
    BigDecimal price = new BigDecimal("0.0000005");
    transaction.addEntry(coin("SHIB"), amount, amount.multiply(price));
    when(transactionService.getTransactions(1, EMAIL)).thenReturn(List.of(transaction));

    mockMvc
        .perform(get("/transaction").param("portfolioId", "1").with(loggedIn()))
        .andExpect(jsonPath("$.data[0].amount").value("12345678901.1234574"))
        .andExpect(jsonPath("$.data[0].pricePerCoin").value("0.0000005"))
        .andExpect(jsonPath("$.data[0].currency").value("USD"));
  }
}
