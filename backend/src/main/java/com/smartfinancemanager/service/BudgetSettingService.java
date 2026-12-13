package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.BudgetSettingRequest;
import com.smartfinancemanager.dto.BudgetSettingResponse;
import com.smartfinancemanager.dto.FinancialEvaluationResult;
import com.smartfinancemanager.entity.BudgetSetting;
import com.smartfinancemanager.enums.PeriodType;
import com.smartfinancemanager.enums.SavingsGoalType;
import com.smartfinancemanager.exception.BadRequestException;
import com.smartfinancemanager.exception.UnauthorizedException;
import com.smartfinancemanager.repository.AlertStateRepository;
import com.smartfinancemanager.repository.BudgetSettingRepository;
import com.smartfinancemanager.repository.UserRepository;
import com.smartfinancemanager.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Service
public class BudgetSettingService {

    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100.00");

    private final BudgetSettingRepository budgetSettingRepository;
    private final UserRepository userRepository;
    private final AlertStateRepository alertStateRepository;
    private final FinancialEvaluationService financialEvaluationService;

    public BudgetSettingService(
            BudgetSettingRepository budgetSettingRepository,
            UserRepository userRepository,
            AlertStateRepository alertStateRepository,
            FinancialEvaluationService financialEvaluationService
    ) {
        this.budgetSettingRepository = budgetSettingRepository;
        this.userRepository = userRepository;
        this.alertStateRepository = alertStateRepository;
        this.financialEvaluationService = financialEvaluationService;
    }

    @Transactional
    public BudgetSettingResponse getBudgetSettings() {
        BudgetSetting setting = getOrCreateBudgetSetting();
        FinancialEvaluationResult evaluation = financialEvaluationService.evaluateSnapshot(
                setting.getUser().getId(), setting, LocalDate.now()
        );
        return BudgetSettingResponse.from(setting, evaluation, buildImpactExplanation(setting, evaluation));
    }

    @Transactional
    public BudgetSettingResponse updateBudgetSettings(BudgetSettingRequest request) {
        validateRequest(request);
        BudgetSetting setting = getOrCreateBudgetSetting();

        setting.setSavingsGoalType(request.savingsGoalType());
        if (request.savingsGoalType() == SavingsGoalType.FIXED_AMOUNT) {
            setting.setSavingsGoalAmount(scale(request.savingsGoalAmount()));
            setting.setSavingsGoalPercentage(
                    request.savingsGoalPercentage() != null ? scale(request.savingsGoalPercentage()) : null
            );
        } else {
            setting.setSavingsGoalPercentage(scale(request.savingsGoalPercentage()));
            setting.setSavingsGoalAmount(
                    request.savingsGoalAmount() != null ? scale(request.savingsGoalAmount()) : null
            );
        }

        setting.setSpendingWarningThreshold(
                request.spendingWarningThreshold() != null ? scale(request.spendingWarningThreshold()) : null
        );
        setting.setMinimumSavingsFloor(
                request.minimumSavingsFloor() != null ? scale(request.minimumSavingsFloor()) : null
        );
        setting.setPeriodType(request.periodType() != null ? request.periodType() : PeriodType.MONTHLY);

        BudgetSetting saved = budgetSettingRepository.saveAndFlush(setting);
        FinancialEvaluationResult evaluation = financialEvaluationService.evaluateOnSettingsUpdate(saved, LocalDate.now());
        return BudgetSettingResponse.from(saved, evaluation, buildImpactExplanation(saved, evaluation));
    }

    @Transactional
    public BudgetSettingResponse resetBudgetSettings(boolean resetSettings) {
        BudgetSetting setting = getOrCreateBudgetSetting();
        Long userId = setting.getUser().getId();

        alertStateRepository.deleteByUserId(userId);

        if (resetSettings) {
            setting.resetToDefaults();
            setting = budgetSettingRepository.saveAndFlush(setting);
        }

        FinancialEvaluationResult evaluation = financialEvaluationService.evaluateSnapshot(
                userId, setting, LocalDate.now()
        );

        String explanation = resetSettings
                ? "Budget settings have been reset to defaults and all active alert states have been cleared for re-evaluation."
                : "All alert states have been cleared for re-evaluation while keeping your configured thresholds.";
        return BudgetSettingResponse.from(setting, evaluation, explanation);
    }

    private BudgetSetting getOrCreateBudgetSetting() {
        Long userId = SecurityUtils.requireCurrentUserId();
        return budgetSettingRepository.findByUserId(userId)
                .orElseGet(() -> {
                    if (!userRepository.existsById(userId)) {
                        throw new UnauthorizedException("Authenticated user not found");
                    }
                    budgetSettingRepository.insertDefaultIfAbsent(userId);
                    return budgetSettingRepository.findByUserId(userId)
                            .orElseThrow(() -> new UnauthorizedException("Unable to initialize budget settings"));
                });
    }

    private void validateRequest(BudgetSettingRequest request) {
        if (request.savingsGoalType() == SavingsGoalType.FIXED_AMOUNT) {
            if (request.savingsGoalAmount() == null) {
                throw new BadRequestException("savingsGoalAmount is required when savingsGoalType is FIXED_AMOUNT");
            }
            if (request.savingsGoalAmount().compareTo(BigDecimal.ZERO) < 0) {
                throw new BadRequestException("savingsGoalAmount must be zero or greater");
            }
        } else if (request.savingsGoalType() == SavingsGoalType.PERCENTAGE) {
            if (request.savingsGoalPercentage() == null) {
                throw new BadRequestException("savingsGoalPercentage is required when savingsGoalType is PERCENTAGE");
            }
            if (request.savingsGoalPercentage().compareTo(BigDecimal.ZERO) < 0
                    || request.savingsGoalPercentage().compareTo(ONE_HUNDRED) > 0) {
                throw new BadRequestException("savingsGoalPercentage must be between 0 and 100");
            }
        }

        if (request.spendingWarningThreshold() != null
                && request.spendingWarningThreshold().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("spendingWarningThreshold must be zero or greater");
        }
        if (request.minimumSavingsFloor() != null
                && request.minimumSavingsFloor().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("minimumSavingsFloor must be zero or greater");
        }
    }

    private String buildImpactExplanation(BudgetSetting setting, FinancialEvaluationResult eval) {
        StringBuilder sb = new StringBuilder();
        if (setting.getSavingsGoalType() == SavingsGoalType.PERCENTAGE) {
            BigDecimal pct = setting.getSavingsGoalPercentage() != null ? setting.getSavingsGoalPercentage() : BigDecimal.ZERO;
            sb.append("Percentage savings goal (").append(pct).append("% of ")
                    .append(eval.totalIncome()).append(" = ").append(eval.savingsGoal()).append(") ");
        } else {
            sb.append("Fixed savings goal (").append(eval.savingsGoal()).append(") ");
        }
        sb.append("sets planned spendable amount to ").append(eval.plannedSpendableAmount())
                .append(" for ").append(eval.periodKey()).append(". ");

        if (setting.getSpendingWarningThreshold() != null) {
            sb.append("Spending warning triggers independently when expenses reach ")
                    .append(setting.getSpendingWarningThreshold()).append(". ");
        } else {
            sb.append("Spending warning is disabled. ");
        }

        if (setting.getMinimumSavingsFloor() != null) {
            sb.append("Savings-floor alert triggers independently when remaining balance falls below ")
                    .append(setting.getMinimumSavingsFloor()).append(".");
        } else {
            sb.append("Savings-floor alert is disabled.");
        }

        return sb.toString();
    }

    private static BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }
}
