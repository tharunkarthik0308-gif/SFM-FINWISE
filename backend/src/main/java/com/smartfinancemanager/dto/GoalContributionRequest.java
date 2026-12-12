package com.smartfinancemanager.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record GoalContributionRequest(
        @NotNull(message = "Contribution amount is required")
        @DecimalMin(value = "0.01", message = "Contribution amount must be greater than zero")
        @Digits(integer = 13, fraction = 2, message = "Contribution amount must have at most 13 integer digits and 2 decimal places")
        BigDecimal amount,

        LocalDate contributionDate,

        @Size(max = 500, message = "Description must not exceed 500 characters")
        String description
) {
}
