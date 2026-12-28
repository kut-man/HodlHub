package com.example.hodlhub.dto.response;

import java.time.LocalDateTime;

public record PortfolioHistoryPoint(LocalDateTime date, double value) {}
