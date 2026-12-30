package com.example.hodlhub.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PortfolioHolding {
  private String ticker;
  private String name;
  private double quantity;
  private double averagePurchasePrice;

  // Missing when the coin has no live price.
  private Double currentPrice;
  private Double totalValue;
  private Double oneHourChangePercent;
  private Double yesterdayChangePercent;
  private Double sevenDaysChangePercent;
  private Double plValue;
  private Double plPercentValue;
}
