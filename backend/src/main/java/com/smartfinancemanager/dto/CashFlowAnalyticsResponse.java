package com.smartfinancemanager.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record CashFlowAnalyticsResponse(
        LocalDate periodStart,
        LocalDate periodEnd,
        LocalDate previousPeriodStart,
        LocalDate previousPeriodEnd,
        BigDecimal totalInflow,
        BigDecimal totalOutflow,
        BigDecimal netCashFlow,
        BigDecimal savingsRate,
        BigDecimal previousInflow,
        BigDecimal previousOutflow,
        BigDecimal previousNetCashFlow,
        List<MonthlyTrendItem> monthlyCashFlow
) {
}
