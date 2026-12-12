package com.smartfinancemanager.dto;

import com.smartfinancemanager.entity.SavingsGoal;
import com.smartfinancemanager.enums.GoalStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;

public record SavingsGoalResponse(
        Long id,
        String goalName,
        BigDecimal targetAmount,
        BigDecimal savedAmount,
        BigDecimal remainingAmount,
        BigDecimal progressPercentage,
        LocalDate targetDate,
        GoalStatus status,
        Instant createdAt,
        Instant updatedAt
) {
    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100.00");

    public static SavingsGoalResponse from(SavingsGoal goal) {
        BigDecimal target = goal.getTargetAmount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal saved = (goal.getSavedAmount() != null ? goal.getSavedAmount() : BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal remaining = computeRemainingAmount(target, saved);
        BigDecimal progress = computeProgressPercentage(target, saved);

        return new SavingsGoalResponse(
                goal.getId(),
                goal.getGoalName(),
                target,
                saved,
                remaining,
                progress,
                goal.getTargetDate(),
                goal.getStatus(),
                goal.getCreatedAt(),
                goal.getUpdatedAt()
        );
    }

    public static BigDecimal computeRemainingAmount(BigDecimal target, BigDecimal saved) {
        return target.subtract(saved).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal computeProgressPercentage(BigDecimal target, BigDecimal saved) {
        if (target.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return saved.multiply(BigDecimal.valueOf(100))
                .divide(target, 2, RoundingMode.HALF_UP)
                .min(ONE_HUNDRED);
    }
}
