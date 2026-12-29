package com.example.hodlhub.util;

import java.math.BigDecimal;

public interface CoinNetAmountProjection {

  String getCoinTicker();

  BigDecimal getNetAmount();
}
