package com.example.hodlhub.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/** The result of an import. A preview has no portfolio ID, because it saves nothing. */
public record PortfolioImportResponse(
    Integer portfolioId,
    int rowCount,
    int transactionCount,
    Instant firstDate,
    Instant lastDate,
    String timeZone,
    List<Holding> holdings,
    Map<String, Integer> skippedRows) {

  public record Holding(String ticker, String name, double quantity) {}
}
