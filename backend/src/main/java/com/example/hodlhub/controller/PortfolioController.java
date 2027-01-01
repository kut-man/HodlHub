package com.example.hodlhub.controller;

import com.example.hodlhub.dto.request.PortfolioInput;
import com.example.hodlhub.dto.response.PortfolioHistoryPoint;
import com.example.hodlhub.dto.response.PortfolioImportResponse;
import com.example.hodlhub.dto.response.PortfolioResponse;
import com.example.hodlhub.security.UserPrincipal;
import com.example.hodlhub.service.BinanceImportService;
import com.example.hodlhub.service.PortfolioHistoryService;
import com.example.hodlhub.service.PortfolioService;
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
@RequestMapping("/portfolio")
@RequiredArgsConstructor
public class PortfolioController {

  private final PortfolioService portfolioService;
  private final PortfolioHistoryService portfolioHistoryService;
  private final BinanceImportService binanceImportService;

  @PostMapping
  public ResponseEntity<ApiResponse<Void>> createPortfolio(
      @RequestBody @Valid PortfolioInput input,
      BindingResult bindingResult,
      @AuthenticationPrincipal UserPrincipal principal) {

    if (bindingResult.hasErrors()) {
      HttpStatus status = HttpStatus.BAD_REQUEST;
      ApiResponse<Void> response = new ApiResponse<>(status, bindingResult, "/portfolio");
      return new ResponseEntity<>(response, status);
    }

    portfolioService.create(input, principal.getUsername());

    HttpStatus status = HttpStatus.CREATED;
    ApiResponse<Void> response =
        new ApiResponse<>(status, "Portfolio created successfully", "/portfolio");

    return new ResponseEntity<>(response, status);
  }

  @GetMapping
  public ResponseEntity<ApiResponse<List<PortfolioResponse>>> getPortfolios(
      @AuthenticationPrincipal UserPrincipal principal) {
    List<PortfolioResponse> portfolios =
        portfolioService.getPortfolios(principal.getUsername()).stream()
            .map(PortfolioResponse::from)
            .toList();

    HttpStatus status = HttpStatus.OK;
    ApiResponse<List<PortfolioResponse>> response =
        new ApiResponse<>(status, portfolios, "/portfolio");

    return new ResponseEntity<>(response, status);
  }

  @PostMapping(value = "/import/binance", consumes = "text/csv")
  public ResponseEntity<ApiResponse<PortfolioImportResponse>> importBinanceRecords(
      @RequestBody String csv,
      @RequestParam(defaultValue = "") String fileName,
      @RequestParam(defaultValue = "false") boolean preview,
      @AuthenticationPrincipal UserPrincipal principal) {
    PortfolioImportResponse result =
        binanceImportService.importRecords(csv, fileName, preview, principal.getUsername());

    HttpStatus status = preview ? HttpStatus.OK : HttpStatus.CREATED;
    ApiResponse<PortfolioImportResponse> response =
        new ApiResponse<>(status, result, "/portfolio/import/binance");

    return new ResponseEntity<>(response, status);
  }

  @GetMapping("/{portfolioId}")
  public ResponseEntity<ApiResponse<PortfolioResponse>> getPortfolio(
      @AuthenticationPrincipal UserPrincipal principal, @PathVariable int portfolioId) {
    PortfolioResponse portfolio =
        PortfolioResponse.from(portfolioService.getById(portfolioId, principal.getUsername()));

    HttpStatus status = HttpStatus.OK;
    ApiResponse<PortfolioResponse> response = new ApiResponse<>(status, portfolio, "/portfolio");

    return new ResponseEntity<>(response, status);
  }

  @GetMapping("/{portfolioId}/chart/{interval}")
  public ResponseEntity<ApiResponse<List<PortfolioHistoryPoint>>> getPortfolioHistory(
      @AuthenticationPrincipal UserPrincipal principal,
      @PathVariable int portfolioId,
      @PathVariable String interval) {
    List<PortfolioHistoryPoint> history =
        portfolioHistoryService.getPortfolioHistory(portfolioId, principal.getUsername(), interval);

    HttpStatus status = HttpStatus.OK;
    ApiResponse<List<PortfolioHistoryPoint>> response =
        new ApiResponse<>(status, history, "/portfolio");

    return new ResponseEntity<>(response, status);
  }

  @PutMapping("/{portfolioId}")
  public ResponseEntity<ApiResponse<Void>> updatePortfolio(
      @PathVariable int portfolioId,
      @RequestBody @Valid PortfolioInput input,
      BindingResult bindingResult,
      @AuthenticationPrincipal UserPrincipal principal) {

    if (bindingResult.hasErrors()) {
      HttpStatus status = HttpStatus.BAD_REQUEST;
      ApiResponse<Void> response = new ApiResponse<>(status, bindingResult, "/portfolio");
      return new ResponseEntity<>(response, status);
    }

    portfolioService.update(input, portfolioId, principal.getUsername());

    HttpStatus status = HttpStatus.OK;
    ApiResponse<Void> response =
        new ApiResponse<>(status, "Portfolio updated successfully", "/portfolio");

    return new ResponseEntity<>(response, status);
  }

  @DeleteMapping("/{portfolioId}")
  public ResponseEntity<ApiResponse<Void>> deletePortfolio(
      @PathVariable int portfolioId, @AuthenticationPrincipal UserPrincipal principal) {
    portfolioService.delete(portfolioId, principal.getUsername());
    HttpStatus status = HttpStatus.OK;
    ApiResponse<Void> response =
        new ApiResponse<>(status, "Portfolio removed successfully", "/portfolio");

    return new ResponseEntity<>(response, status);
  }

  @DeleteMapping("/{portfolioId}/{ticker}")
  public ResponseEntity<ApiResponse<Void>> deleteHolding(
      @PathVariable int portfolioId,
      @PathVariable String ticker,
      @AuthenticationPrincipal UserPrincipal principal) {
    portfolioService.deleteHolding(portfolioId, ticker, principal.getUsername());
    HttpStatus status = HttpStatus.OK;
    ApiResponse<Void> response =
        new ApiResponse<>(status, "Asset removed successfully", "/portfolio");

    return new ResponseEntity<>(response, status);
  }
}
