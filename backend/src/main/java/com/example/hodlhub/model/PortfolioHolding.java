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
  private double currentPrice;
  private double totalValue;
  private double oneHourChangePercent;
  private double yesterdayChangePercent;
  private double sevenDaysChangePercent;
  private double plValue;
  private double plPercentValue;
}
