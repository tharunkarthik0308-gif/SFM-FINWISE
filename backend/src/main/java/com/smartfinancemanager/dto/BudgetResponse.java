package com.smartfinancemanager.dto;

import com.smartfinancemanager.entity.Budget;
import com.smartfinancemanager.enums.ExpenseCategory;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

public record BudgetResponse(
        Long id,
        String category,
        BigDecimal monthlyLimit,
        BigDecimal spent,
        BigDecimal remaining,
        BigDecimal percentageUsed,
        boolean overBudget,
        int month,
        int year,
        String color,
        Instant createdAt,
        Instant updatedAt
) {
    public static BudgetResponse from(Budget budget, BigDecimal actualSpent) {
        BigDecimal limit = budget.getMonthlyLimit().setScale(2, RoundingMode.HALF_UP);
        BigDecimal spent = (actualSpent != null ? actualSpent : BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal remaining = limit.subtract(spent).setScale(2, RoundingMode.HALF_UP);
        BigDecimal percentageUsed = limit.compareTo(BigDecimal.ZERO) > 0
                ? spent.multiply(BigDecimal.valueOf(100)).divide(limit, 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        boolean overBudget = spent.compareTo(limit) > 0;
        String color = ExpenseCategory.colorFor(budget.getCategory());

        return new BudgetResponse(
                budget.getId(),
                budget.getCategory(),
                limit,
                spent,
                remaining,
                percentageUsed,
                overBudget,
                budget.getMonth(),
                budget.getYear(),
                color,
                budget.getCreatedAt(),
                budget.getUpdatedAt()
        );
    }
}
