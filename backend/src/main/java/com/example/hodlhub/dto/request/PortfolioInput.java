package com.example.hodlhub.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

public record PortfolioInput(
    @NotBlank(message = "Portfolio name is missing!")
        @Size(max = 24, message = "Portfolio name should be less then 24 characters!")
        String name,
    @NotEmpty(message = "Avatar is missing!") String avatar,
    @NotEmpty(message = "Icon background color is missing!") String color) {}
