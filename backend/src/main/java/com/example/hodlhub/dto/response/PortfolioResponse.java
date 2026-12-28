package com.example.hodlhub.dto.response;

import com.example.hodlhub.model.Portfolio;
import com.example.hodlhub.model.PortfolioHolding;
import com.example.hodlhub.model.PortfolioStatistics;
import java.util.List;

public record PortfolioResponse(
    int id,
    String name,
    String avatar,
    String color,
    Double totalAmount,
    Double valueChange24h,
    Double valueChangePercentage24h,
    List<PortfolioHolding> holdings,
    PortfolioStatistics statistics) {

  public static PortfolioResponse from(Portfolio portfolio) {
    return new PortfolioResponse(
        portfolio.getId(),
        portfolio.getName(),
        portfolio.getAvatar(),
        portfolio.getColor(),
        portfolio.getTotalAmount(),
        portfolio.getValueChange24h(),
        portfolio.getValueChangePercentage24h(),
        portfolio.getHoldings(),
        portfolio.getStatistics());
  }
}
