package com.smartfinancemanager.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.smartfinancemanager.entity.BudgetSetting;
import com.smartfinancemanager.enums.PeriodType;
import com.smartfinancemanager.enums.SavingsGoalType;

import java.math.BigDecimal;
import java.time.Instant;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record BudgetSettingResponse(
        Long id,
        SavingsGoalType savingsGoalType,
        BigDecimal savingsGoalAmount,
        BigDecimal savingsGoalPercentage,
        BigDecimal spendingWarningThreshold,
        BigDecimal minimumSavingsFloor,
        PeriodType periodType,
        FinancialEvaluationResult currentPeriodEvaluation,
        String impactExplanation,
        Instant updatedAt
) {
    public static BudgetSettingResponse from(
            BudgetSetting setting,
            FinancialEvaluationResult evaluation,
            String impactExplanation
    ) {
        return new BudgetSettingResponse(
                setting.getId(),
                setting.getSavingsGoalType(),
                setting.getSavingsGoalAmount(),
                setting.getSavingsGoalPercentage(),
                setting.getSpendingWarningThreshold(),
                setting.getMinimumSavingsFloor(),
                setting.getPeriodType(),
                evaluation,
                impactExplanation,
                setting.getUpdatedAt()
        );
    }
}
