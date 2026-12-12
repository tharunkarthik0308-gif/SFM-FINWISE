package com.smartfinancemanager.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.math.BigDecimal;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record DashboardSummaryResponse(
        BigDecimal totalIncome,
        BigDecimal totalExpenses,
        BigDecimal remainingBalance,
        BigDecimal plannedSpendableAmount,
        BigDecimal totalSavingsGoal,
        BigDecimal currentMonthIncome,
        BigDecimal currentMonthExpenses,
        BigDecimal currentMonthRemainingBalance,
        int activeBudgetCount,
        int activeSavingsGoalsCount,
        long unreadNotificationCount,
        boolean savingsGoalExceedsIncome,
        String validationWarning,
        boolean spendingWarningTriggered,
        boolean savingsFloorTriggered,
        List<BudgetResponse> budgets,
        List<SavingsGoalResponse> savingsGoals,
        List<TransactionResponse> recentTransactions
) {
}
