package com.smartfinancemanager.dto;

import com.smartfinancemanager.enums.GoalStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SavingsGoalRequest(
        @NotBlank(message = "Goal name is required")
        @Size(max = 150, message = "Goal name must not exceed 150 characters")
        String goalName,

        @NotNull(message = "Target amount is required")
        @DecimalMin(value = "0.01", message = "Target amount must be greater than zero")
        @Digits(integer = 13, fraction = 2, message = "Target amount must have at most 13 integer digits and 2 decimal places")
        BigDecimal targetAmount,

        LocalDate targetDate,

        GoalStatus status
) {
}
