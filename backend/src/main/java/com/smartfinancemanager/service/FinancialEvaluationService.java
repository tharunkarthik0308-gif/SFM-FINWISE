package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.FinancialEvaluationResult;
import com.smartfinancemanager.entity.AlertState;
import com.smartfinancemanager.entity.BudgetSetting;
import com.smartfinancemanager.entity.Notification;
import com.smartfinancemanager.entity.User;
import com.smartfinancemanager.entity.UserPreference;
import com.smartfinancemanager.enums.AlertType;
import com.smartfinancemanager.enums.NotificationType;
import com.smartfinancemanager.enums.PeriodType;
import com.smartfinancemanager.enums.SavingsGoalType;
import com.smartfinancemanager.enums.TransactionType;
import com.smartfinancemanager.repository.AlertStateRepository;
import com.smartfinancemanager.repository.BudgetSettingRepository;
import com.smartfinancemanager.repository.NotificationRepository;
import com.smartfinancemanager.repository.TransactionRepository;
import com.smartfinancemanager.repository.UserPreferenceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.IsoFields;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Optional;

@Service
public class FinancialEvaluationService {

    public record PeriodWindow(PeriodType periodType, String periodKey, LocalDate start, LocalDate end) {
    }

    private final BudgetSettingRepository budgetSettingRepository;
    private final TransactionRepository transactionRepository;
    private final AlertStateRepository alertStateRepository;
    private final NotificationRepository notificationRepository;
    private final UserPreferenceRepository userPreferenceRepository;

    public FinancialEvaluationService(
            BudgetSettingRepository budgetSettingRepository,
            TransactionRepository transactionRepository,
            AlertStateRepository alertStateRepository,
            NotificationRepository notificationRepository,
            UserPreferenceRepository userPreferenceRepository
    ) {
        this.budgetSettingRepository = budgetSettingRepository;
        this.transactionRepository = transactionRepository;
        this.alertStateRepository = alertStateRepository;
        this.notificationRepository = notificationRepository;
        this.userPreferenceRepository = userPreferenceRepository;
    }

    @Transactional(readOnly = true)
    public FinancialEvaluationResult evaluateSnapshot(Long userId, BudgetSetting setting, LocalDate referenceDate) {
        PeriodWindow window = resolvePeriodWindow(setting.getPeriodType(), referenceDate);
        return computeEvaluation(userId, setting, window);
    }

    @Transactional
    public FinancialEvaluationResult evaluatePeriod(Long userId, LocalDate referenceDate) {
        Optional<BudgetSetting> settingOpt = budgetSettingRepository.findByUserId(userId);
        if (settingOpt.isEmpty()) {
            return null;
        }
        BudgetSetting setting = settingOpt.get();
        PeriodWindow window = resolvePeriodWindow(setting.getPeriodType(), referenceDate);
        return evaluateAndSyncAlerts(setting, window);
    }

    @Transactional
    public void evaluatePeriodsForTransactionUpdate(Long userId, LocalDate previousDate, LocalDate newDate) {
        Optional<BudgetSetting> settingOpt = budgetSettingRepository.findByUserId(userId);
        if (settingOpt.isEmpty()) {
            return;
        }
        BudgetSetting setting = settingOpt.get();
        PeriodWindow previousWindow = resolvePeriodWindow(setting.getPeriodType(), previousDate);
        PeriodWindow newWindow = resolvePeriodWindow(setting.getPeriodType(), newDate);

        evaluateAndSyncAlerts(setting, previousWindow);
        if (!previousWindow.periodKey().equals(newWindow.periodKey())) {
            evaluateAndSyncAlerts(setting, newWindow);
        }
    }

    @Transactional
    public FinancialEvaluationResult evaluateAndSyncAlerts(BudgetSetting setting, LocalDate referenceDate) {
        PeriodWindow window = resolvePeriodWindow(setting.getPeriodType(), referenceDate);
        return evaluateAndSyncAlerts(setting, window);
    }

    @Transactional
    public FinancialEvaluationResult evaluateOnSettingsUpdate(BudgetSetting setting, LocalDate referenceDate) {
        PeriodWindow window = resolvePeriodWindow(setting.getPeriodType(), referenceDate);
        FinancialEvaluationResult snapshot = computeEvaluation(setting.getUser().getId(), setting, window);
        boolean hasTransactions = snapshot.totalIncome().compareTo(BigDecimal.ZERO) > 0
                || snapshot.totalExpenses().compareTo(BigDecimal.ZERO) > 0;
        if (hasTransactions) {
            return evaluateAndSyncAlerts(setting, window);
        }
        return snapshot;
    }

    private FinancialEvaluationResult evaluateAndSyncAlerts(BudgetSetting setting, PeriodWindow window) {
        Long userId = setting.getUser().getId();
        FinancialEvaluationResult result = computeEvaluation(userId, setting, window);

        boolean notificationsEnabled = userPreferenceRepository.findByUserId(userId)
                .map(UserPreference::isNotificationsEnabled)
                .orElse(true);

        processAlert(
                setting.getUser(),
                AlertType.SPENDING_WARNING,
                window,
                result.spendingWarningTriggered(),
                setting.getSpendingWarningThreshold(),
                result.totalExpenses(),
                notificationsEnabled
        );

        processAlert(
                setting.getUser(),
                AlertType.SAVINGS_FLOOR_ALERT,
                window,
                result.savingsFloorTriggered(),
                setting.getMinimumSavingsFloor(),
                result.remainingBalance(),
                notificationsEnabled
        );

        return result;
    }

    private void processAlert(
            User user,
            AlertType alertType,
            PeriodWindow window,
            boolean conditionMet,
            BigDecimal thresholdAmount,
            BigDecimal currentAmount,
            boolean notificationsEnabled
    ) {
        Optional<AlertState> existingOpt = alertStateRepository.findByUserIdAndAlertTypeAndPeriodTypeAndPeriodKey(
                user.getId(),
                alertType,
                window.periodType(),
                window.periodKey()
        );

        if (thresholdAmount == null) {
            if (existingOpt.isPresent()) {
                AlertState state = existingOpt.get();
                if (state.isTriggered()) {
                    state.setTriggered(false);
                    state.setThresholdAmount(null);
                    state.setCurrentAmount(currentAmount);
                    alertStateRepository.saveAndFlush(state);
                }
            }
            return;
        }

        BigDecimal scaledThreshold = scale(thresholdAmount);
        BigDecimal scaledCurrent = scale(currentAmount);

        if (conditionMet) {
            AlertState state = existingOpt.orElseGet(
                    () -> new AlertState(user, alertType, window.periodType(), window.periodKey())
            );
            boolean alreadyTriggered = state.isTriggered();
            state.setTriggered(true);
            state.setThresholdAmount(scaledThreshold);
            state.setCurrentAmount(scaledCurrent);

            if (!alreadyTriggered) {
                state.setLastTriggeredAt(Instant.now());
                alertStateRepository.saveAndFlush(state);
                if (notificationsEnabled) {
                    notificationRepository.save(
                            buildNotification(user, alertType, window.periodKey(), scaledThreshold, scaledCurrent)
                    );
                }
            } else {
                alertStateRepository.saveAndFlush(state);
            }
        } else if (existingOpt.isPresent()) {
            AlertState state = existingOpt.get();
            state.setTriggered(false);
            state.setThresholdAmount(scaledThreshold);
            state.setCurrentAmount(scaledCurrent);
            alertStateRepository.saveAndFlush(state);
        }
    }

    private Notification buildNotification(
            User user,
            AlertType alertType,
            String periodKey,
            BigDecimal thresholdAmount,
            BigDecimal currentAmount
    ) {
        if (alertType == AlertType.SPENDING_WARNING) {
            String title = "Spending warning reached (" + periodKey + ")";
            String message = "Total expenses of " + currentAmount
                    + " have reached or exceeded your spending warning threshold of " + thresholdAmount
                    + " for period " + periodKey + ".";
            return new Notification(
                    user,
                    NotificationType.SPENDING_WARNING,
                    title,
                    message,
                    thresholdAmount,
                    currentAmount,
                    periodKey
            );
        }

        String title = "Savings floor alert (" + periodKey + ")";
        String message = "Remaining balance of " + currentAmount
                + " has fallen below your minimum savings floor of " + thresholdAmount
                + " for period " + periodKey + ".";
        return new Notification(
                user,
                NotificationType.SAVINGS_FLOOR_ALERT,
                title,
                message,
                thresholdAmount,
                currentAmount,
                periodKey
        );
    }

    private FinancialEvaluationResult computeEvaluation(Long userId, BudgetSetting setting, PeriodWindow window) {
        List<Object[]> totals = transactionRepository.sumAmountsByTypeForUserAndDateRange(
                userId,
                window.start(),
                window.end()
        );

        BigDecimal totalIncome = zero();
        BigDecimal totalExpenses = zero();

        for (Object[] row : totals) {
            TransactionType txType = (TransactionType) row[0];
            BigDecimal sum = row[1] != null ? scale((BigDecimal) row[1]) : zero();
            if (txType == TransactionType.INCOME) {
                totalIncome = sum;
            } else if (txType == TransactionType.EXPENSE) {
                totalExpenses = sum;
            }
        }

        BigDecimal remainingBalance = scale(totalIncome.subtract(totalExpenses));
        BigDecimal savingsGoal = computeSavingsGoal(setting, totalIncome);

        boolean savingsGoalExceedsIncome = savingsGoal.compareTo(totalIncome) > 0;
        BigDecimal plannedSpendableAmount = savingsGoalExceedsIncome
                ? zero()
                : scale(totalIncome.subtract(savingsGoal));

        String validationWarning = savingsGoalExceedsIncome
                ? "Savings goal (" + savingsGoal + ") exceeds total income (" + totalIncome
                        + ") for period " + window.periodKey()
                        + "; planned spendable amount has been floored to 0.00 to avoid a negative budget."
                : null;

        boolean spendingWarningTriggered = setting.getSpendingWarningThreshold() != null
                && totalExpenses.compareTo(setting.getSpendingWarningThreshold()) >= 0;

        boolean savingsFloorTriggered = setting.getMinimumSavingsFloor() != null
                && remainingBalance.compareTo(setting.getMinimumSavingsFloor()) < 0;

        return new FinancialEvaluationResult(
                window.periodType(),
                window.periodKey(),
                window.start(),
                window.end(),
                totalIncome,
                totalExpenses,
                remainingBalance,
                savingsGoal,
                plannedSpendableAmount,
                savingsGoalExceedsIncome,
                validationWarning,
                spendingWarningTriggered,
                savingsFloorTriggered
        );
    }

    private BigDecimal computeSavingsGoal(BudgetSetting setting, BigDecimal totalIncome) {
        if (setting.getSavingsGoalType() == SavingsGoalType.PERCENTAGE) {
            BigDecimal pct = setting.getSavingsGoalPercentage();
            if (pct == null || pct.compareTo(BigDecimal.ZERO) <= 0) {
                return zero();
            }
            return totalIncome.multiply(pct).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }
        return setting.getSavingsGoalAmount() != null ? scale(setting.getSavingsGoalAmount()) : zero();
    }

    public PeriodWindow resolvePeriodWindow(PeriodType periodType, LocalDate referenceDate) {
        PeriodType effectiveType = periodType != null ? periodType : PeriodType.MONTHLY;
        LocalDate date = referenceDate != null ? referenceDate : LocalDate.now();

        return switch (effectiveType) {
            case MONTHLY -> {
                YearMonth ym = YearMonth.from(date);
                yield new PeriodWindow(PeriodType.MONTHLY, ym.toString(), ym.atDay(1), ym.atEndOfMonth());
            }
            case WEEKLY -> {
                LocalDate start = date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                LocalDate end = start.plusDays(6);
                int weekYear = start.get(IsoFields.WEEK_BASED_YEAR);
                int weekNumber = start.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR);
                String key = String.format("%d-W%02d", weekYear, weekNumber);
                yield new PeriodWindow(PeriodType.WEEKLY, key, start, end);
            }
            case YEARLY -> {
                LocalDate start = LocalDate.of(date.getYear(), 1, 1);
                LocalDate end = LocalDate.of(date.getYear(), 12, 31);
                yield new PeriodWindow(PeriodType.YEARLY, String.valueOf(date.getYear()), start, end);
            }
        };
    }

    private static BigDecimal zero() {
        return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    }

    private static BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }
}
