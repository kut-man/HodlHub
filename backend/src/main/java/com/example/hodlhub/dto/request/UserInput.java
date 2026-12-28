package com.example.hodlhub.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserInput(
    @NotBlank(message = "Name is missing!") @Size(min = 2, max = 100, message = "Invalid Name!")
        String name,
    String avatar) {}
