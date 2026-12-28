package com.example.hodlhub.controller;

import com.example.hodlhub.dto.response.CoinResponse;
import com.example.hodlhub.service.CoinService;
import com.example.hodlhub.util.ApiResponse;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/coin")
public class CoinController {
  private final CoinService coinService;

  public CoinController(CoinService coinService) {
    this.coinService = coinService;
  }

  @GetMapping
  public ResponseEntity<ApiResponse<List<CoinResponse>>> getCoins() {
    List<CoinResponse> coins =
        coinService.getCoinsWithPrices().stream().map(CoinResponse::from).toList();

    HttpStatus status = HttpStatus.OK;
    ApiResponse<List<CoinResponse>> response = new ApiResponse<>(status, coins, "/coin");

    return new ResponseEntity<>(response, status);
  }
}
