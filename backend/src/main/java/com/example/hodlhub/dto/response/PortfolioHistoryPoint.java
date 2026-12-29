package com.example.hodlhub.dto.response;

import java.time.Instant;

public record PortfolioHistoryPoint(Instant date, double value) {}
