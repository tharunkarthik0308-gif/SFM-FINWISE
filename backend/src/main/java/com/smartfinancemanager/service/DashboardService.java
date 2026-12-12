package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.BudgetResponse;
import com.smartfinancemanager.dto.DashboardSummaryResponse;
import com.smartfinancemanager.dto.FinancialEvaluationResult;
import com.smartfinancemanager.dto.SavingsGoalResponse;
import com.smartfinancemanager.dto.TransactionResponse;
import com.smartfinancemanager.dto.TransactionSummaryResponse;
import com.smartfinancemanager.entity.BudgetSetting;
import com.smartfinancemanager.enums.GoalStatus;
import com.smartfinancemanager.repository.BudgetSettingRepository;
import com.smartfinancemanager.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class DashboardService {

    private final TransactionService transactionService;
    private final BudgetService budgetService;
    private final SavingsGoalService savingsGoalService;
    private final FinancialEvaluationService financialEvaluationService;
    private final NotificationService notificationService;
    private final BudgetSettingRepository budgetSettingRepository;

    public DashboardService(
            TransactionService transactionService,
            BudgetService budgetService,
            SavingsGoalService savingsGoalService,
            FinancialEvaluationService financialEvaluationService,
            NotificationService notificationService,
            BudgetSettingRepository budgetSettingRepository
    ) {
        this.transactionService = transactionService;
        this.budgetService = budgetService;
        this.savingsGoalService = savingsGoalService;
        this.financialEvaluationService = financialEvaluationService;
        this.notificationService = notificationService;
        this.budgetSettingRepository = budgetSettingRepository;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        Long userId = SecurityUtils.requireCurrentUserId();
        LocalDate now = LocalDate.now();
        YearMonth currentMonth = YearMonth.from(now);

        TransactionSummaryResponse allTimeSummary = transactionService.getTransactionSummary(
                null, null, null, null, null
        );
        TransactionSummaryResponse currentMonthSummary = transactionService.getTransactionSummary(
                null, null, null, currentMonth.atDay(1), currentMonth.atEndOfMonth()
        );

        BudgetSetting setting = budgetSettingRepository.findByUserId(userId)
                .orElseGet(BudgetSetting::new);
        FinancialEvaluationResult evaluation = financialEvaluationService.evaluateSnapshot(userId, setting, now);

        List<BudgetResponse> budgets = budgetService.getBudgets(
                currentMonth.getMonthValue(), currentMonth.getYear()
        );
        List<SavingsGoalResponse> activeGoals = savingsGoalService.getGoals(GoalStatus.ACTIVE);
        List<TransactionResponse> recentTransactions = transactionService.getTransactions(
                null, null, null, null, null, 0, 5, "transactionDate", "desc"
        ).content();

        long unreadNotificationCount = notificationService.getUnreadCount().getOrDefault("unreadCount", 0L);

        BigDecimal totalIncome = allTimeSummary.totalIncome();
        BigDecimal totalExpenses = allTimeSummary.totalExpenses();
        BigDecimal remainingBalance = allTimeSummary.netBalance();

        return new DashboardSummaryResponse(
                totalIncome,
                totalExpenses,
                remainingBalance,
                evaluation.plannedSpendableAmount(),
                evaluation.savingsGoal(),
                currentMonthSummary.totalIncome(),
                currentMonthSummary.totalExpenses(),
                currentMonthSummary.netBalance(),
                budgets.size(),
                activeGoals.size(),
                unreadNotificationCount,
                evaluation.savingsGoalExceedsIncome(),
                evaluation.validationWarning(),
                evaluation.spendingWarningTriggered(),
                evaluation.savingsFloorTriggered(),
                budgets,
                activeGoals,
                recentTransactions
        );
    }
}
