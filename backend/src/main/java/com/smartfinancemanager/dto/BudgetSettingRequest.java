package com.smartfinancemanager.dto;

import com.smartfinancemanager.enums.PeriodType;
import com.smartfinancemanager.enums.SavingsGoalType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record BudgetSettingRequest(
        @NotNull(message = "Savings goal type is required")
        SavingsGoalType savingsGoalType,

        @DecimalMin(value = "0.00", message = "Savings goal amount must be zero or greater")
        @Digits(integer = 13, fraction = 2, message = "Savings goal amount must have at most 13 integer digits and 2 decimal places")
        BigDecimal savingsGoalAmount,

        @DecimalMin(value = "0.00", message = "Savings goal percentage must be between 0 and 100")
        @DecimalMax(value = "100.00", message = "Savings goal percentage must be between 0 and 100")
        @Digits(integer = 3, fraction = 2, message = "Savings goal percentage must have at most 3 integer digits and 2 decimal places")
        BigDecimal savingsGoalPercentage,

        @DecimalMin(value = "0.00", message = "Spending warning threshold must be zero or greater")
        @Digits(integer = 13, fraction = 2, message = "Spending warning threshold must have at most 13 integer digits and 2 decimal places")
        BigDecimal spendingWarningThreshold,

        @DecimalMin(value = "0.00", message = "Minimum savings floor must be zero or greater")
        @Digits(integer = 13, fraction = 2, message = "Minimum savings floor must have at most 13 integer digits and 2 decimal places")
        BigDecimal minimumSavingsFloor,

        PeriodType periodType
) {
}
