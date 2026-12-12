package com.smartfinancemanager.dto;

import java.math.BigDecimal;

public record TransactionSummaryResponse(
        long totalTransactions,
        BigDecimal totalIncome,
        BigDecimal totalExpenses,
        BigDecimal netBalance
) {
}
