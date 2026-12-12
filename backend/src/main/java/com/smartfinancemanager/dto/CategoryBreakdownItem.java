package com.smartfinancemanager.dto;

import java.math.BigDecimal;

public record CategoryBreakdownItem(
        String category,
        BigDecimal amount,
        BigDecimal percentage,
        long transactionCount,
        String color
) {
}
