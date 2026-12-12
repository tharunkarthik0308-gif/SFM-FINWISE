package com.smartfinancemanager.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record AnalyticsOverviewResponse(
        LocalDate periodStart,
        LocalDate periodEnd,
        LocalDate previousPeriodStart,
        LocalDate previousPeriodEnd,
        BigDecimal totalIncome,
        BigDecimal totalExpenses,
        BigDecimal netCashFlow,
        BigDecimal savingsRate,
        long transactionCount,
        BigDecimal previousPeriodIncome,
        BigDecimal previousPeriodExpenses,
        BigDecimal previousPeriodNetCashFlow,
        BigDecimal previousPeriodSavingsRate,
        BigDecimal incomeChangePercentage,
        BigDecimal expenseChangePercentage,
        BigDecimal netCashFlowChangePercentage,
        BigDecimal allTimeIncome,
        BigDecimal allTimeExpenses,
        BigDecimal allTimeNetCashFlow,
        List<CategoryBreakdownItem> topExpenseCategories
) {
}
