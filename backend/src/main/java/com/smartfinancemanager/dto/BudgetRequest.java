package com.smartfinancemanager.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record BudgetRequest(
        @NotBlank(message = "Category is required")
        @Size(max = 60, message = "Category must not exceed 60 characters")
        String category,

        @NotNull(message = "Monthly limit is required")
        @DecimalMin(value = "0.01", message = "Monthly limit must be greater than zero")
        @Digits(integer = 13, fraction = 2, message = "Monthly limit must have at most 13 integer digits and 2 decimal places")
        BigDecimal monthlyLimit,

        @Min(value = 1, message = "Month must be between 1 and 12")
        @Max(value = 12, message = "Month must be between 1 and 12")
        Integer month,

        @Min(value = 1900, message = "Year must be between 1900 and 2100")
        @Max(value = 2100, message = "Year must be between 1900 and 2100")
        Integer year
) {
}
