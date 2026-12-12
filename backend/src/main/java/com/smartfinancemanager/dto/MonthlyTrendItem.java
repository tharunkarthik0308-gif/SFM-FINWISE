package com.smartfinancemanager.dto;

import java.math.BigDecimal;

public record MonthlyTrendItem(
        int year,
        int month,
        String monthLabel,
        String periodKey,
        BigDecimal income,
        BigDecimal expenses,
        BigDecimal netSavings,
        BigDecimal savingsRate
) {
}
