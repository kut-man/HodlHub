package com.example.hodlhub.controller;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.service.TransactionService;
import com.example.hodlhub.util.enums.TransactionType;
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
  void getTransactions_LongAndTinyNumbers_AreSentAsExactText() throws Exception {
    Transaction transaction = new Transaction();
    transaction.setTransactionType(TransactionType.BUY);
    transaction.setCoin(new Coin());
    transaction.setAmount(new BigDecimal("12345678901.1234574"));
    transaction.setPricePerCoin(new BigDecimal("0.0000005"));
    when(transactionService.getTransactions(1, EMAIL)).thenReturn(List.of(transaction));

    mockMvc
        .perform(get("/transaction").param("portfolioId", "1").with(loggedIn()))
        .andExpect(jsonPath("$.data[0].amount").value("12345678901.1234574"))
        .andExpect(jsonPath("$.data[0].pricePerCoin").value("0.0000005"));
  }
}
