package com.example.hodlhub.controller;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.dto.response.TransactionResponse;
import com.example.hodlhub.security.UserPrincipal;
import com.example.hodlhub.service.TransactionService;
import com.example.hodlhub.util.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/transaction")
@RequiredArgsConstructor
public class TransactionController {

  private final TransactionService transactionService;

  @PostMapping
  public ResponseEntity<ApiResponse<Void>> createTransaction(
      @RequestBody @Valid TransactionInput input,
      BindingResult bindingResult,
      @AuthenticationPrincipal UserPrincipal principal) {
    if (bindingResult.hasErrors()) {
      HttpStatus status = HttpStatus.BAD_REQUEST;
      ApiResponse<Void> response = new ApiResponse<>(status, bindingResult, "/transaction");
      return new ResponseEntity<>(response, status);
    }
    transactionService.create(input, principal.getUsername());

    HttpStatus status = HttpStatus.CREATED;
    ApiResponse<Void> response =
        new ApiResponse<>(status, "Transaction added successfully", "/transaction");

    return new ResponseEntity<>(response, status);
  }

  @GetMapping
  public ResponseEntity<ApiResponse<List<TransactionResponse>>> getTransactions(
      @RequestParam int portfolioId, @AuthenticationPrincipal UserPrincipal principal) {
    List<TransactionResponse> transactions =
        transactionService.getTransactions(portfolioId, principal.getUsername()).stream()
            .map(TransactionResponse::from)
            .toList();

    HttpStatus status = HttpStatus.OK;
    ApiResponse<List<TransactionResponse>> response =
        new ApiResponse<>(status, transactions, "/transaction");

    return new ResponseEntity<>(response, status);
  }

  @PutMapping("/{id}")
  public ResponseEntity<ApiResponse<Void>> updateTransaction(
      @PathVariable int id,
      @RequestBody @Valid TransactionInput input,
      BindingResult bindingResult,
      @AuthenticationPrincipal UserPrincipal principal) {
    if (bindingResult.hasErrors()) {
      HttpStatus status = HttpStatus.BAD_REQUEST;
      ApiResponse<Void> response = new ApiResponse<>(status, bindingResult, "/transaction");
      return new ResponseEntity<>(response, status);
    }
    transactionService.update(id, input, principal.getUsername());

    HttpStatus status = HttpStatus.OK;
    ApiResponse<Void> response =
        new ApiResponse<>(status, "Transaction updated successfully", "/transaction");

    return new ResponseEntity<>(response, status);
  }

  @DeleteMapping("/{id}")
  public ResponseEntity<ApiResponse<Void>> deleteTransaction(
      @PathVariable int id, @AuthenticationPrincipal UserPrincipal principal) {
    transactionService.delete(id, principal.getUsername());

    HttpStatus status = HttpStatus.OK;
    ApiResponse<Void> response =
        new ApiResponse<>(status, "Transaction removed successfully", "/transaction");

    return new ResponseEntity<>(response, status);
  }
}
