package com.smartfinancemanager.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.smartfinancemanager.entity.GoalContribution;
import com.smartfinancemanager.entity.SavingsGoal;
import com.smartfinancemanager.enums.GoalStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record GoalContributionResponse(
        Long id,
        Long goalId,
        BigDecimal amount,
        LocalDate contributionDate,
        String description,
        BigDecimal goalSavedAmount,
        BigDecimal goalRemainingAmount,
        BigDecimal goalProgressPercentage,
        GoalStatus goalStatus,
        Instant createdAt
) {
    public static GoalContributionResponse from(GoalContribution contribution, SavingsGoal goal) {
        BigDecimal target = goal.getTargetAmount().setScale(2, RoundingMode.HALF_UP);
        BigDecimal saved = (goal.getSavedAmount() != null ? goal.getSavedAmount() : BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);

        return new GoalContributionResponse(
                contribution.getId(),
                goal.getId(),
                contribution.getAmount().setScale(2, RoundingMode.HALF_UP),
                contribution.getContributionDate(),
                contribution.getDescription(),
                saved,
                SavingsGoalResponse.computeRemainingAmount(target, saved),
                SavingsGoalResponse.computeProgressPercentage(target, saved),
                goal.getStatus(),
                contribution.getCreatedAt()
        );
    }
}
