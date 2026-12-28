package com.example.hodlhub.controller;

import com.example.hodlhub.dto.request.TransactionInput;
import com.example.hodlhub.security.UserPrincipal;
import com.example.hodlhub.service.TransactionService;
import com.example.hodlhub.util.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/transaction")
public class TransactionController {

  private final TransactionService transactionService;

  public TransactionController(TransactionService transactionService) {
    this.transactionService = transactionService;
  }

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
}
