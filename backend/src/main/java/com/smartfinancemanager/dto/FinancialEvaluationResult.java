package com.smartfinancemanager.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.smartfinancemanager.enums.PeriodType;

import java.math.BigDecimal;
import java.time.LocalDate;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record FinancialEvaluationResult(
        PeriodType periodType,
        String periodKey,
        LocalDate periodStart,
        LocalDate periodEnd,
        BigDecimal totalIncome,
        BigDecimal totalExpenses,
        BigDecimal remainingBalance,
        BigDecimal savingsGoal,
        BigDecimal plannedSpendableAmount,
        boolean savingsGoalExceedsIncome,
        String validationWarning,
        boolean spendingWarningTriggered,
        boolean savingsFloorTriggered
) {
}
