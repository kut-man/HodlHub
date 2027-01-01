package com.example.hodlhub.controller;

import com.example.hodlhub.dto.response.CoinResponse;
import com.example.hodlhub.service.CoinService;
import com.example.hodlhub.util.ApiResponse;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/coin")
@RequiredArgsConstructor
public class CoinController {
  private final CoinService coinService;

  @GetMapping
  public ResponseEntity<ApiResponse<List<CoinResponse>>> getCoins() {
    List<CoinResponse> coins =
        coinService.getCoinsWithPrices().stream().map(CoinResponse::from).toList();

    HttpStatus status = HttpStatus.OK;
    ApiResponse<List<CoinResponse>> response = new ApiResponse<>(status, coins, "/coin");

    return new ResponseEntity<>(response, status);
  }

  @GetMapping("/{ticker}/price")
  public ResponseEntity<ApiResponse<Double>> getPrice(
      @PathVariable String ticker, @RequestParam String currency, @RequestParam Instant date) {
    Double price = coinService.getPriceAt(ticker, currency, date).orElse(null);

    HttpStatus status = HttpStatus.OK;
    ApiResponse<Double> response = new ApiResponse<>(status, price, "/coin/" + ticker + "/price");

    return new ResponseEntity<>(response, status);
  }
}
