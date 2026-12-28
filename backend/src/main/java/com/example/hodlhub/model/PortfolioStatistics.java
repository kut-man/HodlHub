package com.example.hodlhub.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PortfolioStatistics {
  private double totalPlValue;
  private double totalPlPercentValue;
  private double allTotalBuySpent;
  private double bestPlValue;
  private double bestPlPercentValue;
  private String bestName;
  private String bestTicker;
  private double worstPlValue;
  private double worstPlPercentValue;
  private String worstName;
  private String worstTicker;
}
