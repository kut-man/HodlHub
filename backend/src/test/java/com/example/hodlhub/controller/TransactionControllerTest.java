package com.example.hodlhub.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.hodlhub.dto.request.RequestTransactionDTO;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.service.TransactionService;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(TransactionController.class)
class TransactionControllerTest extends ControllerTest {

  @MockitoBean private TransactionService transactionService;

  @Test
  void add_ValidTransaction_ReturnsCreated() throws Exception {
    Transaction transaction = new Transaction();
    when(transactionService.mapToEntity(any(RequestTransactionDTO.class))).thenReturn(transaction);

    mockMvc
        .perform(
            post("/transaction")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "transactionType": "buy",
                      "amount": 0.5,
                      "coin": "BTC",
                      "pricePerCoin": 50000,
                      "portfolioId": 1
                    }
                    """))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.message").value("Transaction added successfully"));

    verify(transactionService).save(eq(transaction), eq(EMAIL));
  }

  @Test
  void add_InvalidTransaction_ReturnsBadRequest() throws Exception {
    mockMvc
        .perform(
            post("/transaction")
                .with(loggedIn())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
        .andExpect(status().isBadRequest());

    verifyNoInteractions(transactionService);
  }
}
