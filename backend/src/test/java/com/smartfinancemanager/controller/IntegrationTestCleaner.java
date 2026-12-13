package com.smartfinancemanager.controller;

import com.smartfinancemanager.repository.AlertStateRepository;
import com.smartfinancemanager.repository.BudgetRepository;
import com.smartfinancemanager.repository.BudgetSettingRepository;
import com.smartfinancemanager.repository.GoalContributionRepository;
import com.smartfinancemanager.repository.NotificationRepository;
import com.smartfinancemanager.repository.RevokedTokenRepository;
import com.smartfinancemanager.repository.SavingsGoalRepository;
import com.smartfinancemanager.repository.TransactionRepository;
import com.smartfinancemanager.repository.UserPreferenceRepository;
import com.smartfinancemanager.repository.UserRepository;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class IntegrationTestCleaner {

    private final NotificationRepository notificationRepository;
    private final AlertStateRepository alertStateRepository;
    private final BudgetSettingRepository budgetSettingRepository;
    private final UserPreferenceRepository userPreferenceRepository;
    private final GoalContributionRepository goalContributionRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final UserRepository userRepository;

    IntegrationTestCleaner(
            NotificationRepository notificationRepository,
            AlertStateRepository alertStateRepository,
            BudgetSettingRepository budgetSettingRepository,
            UserPreferenceRepository userPreferenceRepository,
            GoalContributionRepository goalContributionRepository,
            SavingsGoalRepository savingsGoalRepository,
            BudgetRepository budgetRepository,
            TransactionRepository transactionRepository,
            RevokedTokenRepository revokedTokenRepository,
            UserRepository userRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.alertStateRepository = alertStateRepository;
        this.budgetSettingRepository = budgetSettingRepository;
        this.userPreferenceRepository = userPreferenceRepository;
        this.goalContributionRepository = goalContributionRepository;
        this.savingsGoalRepository = savingsGoalRepository;
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.revokedTokenRepository = revokedTokenRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    void cleanAllTestTables() {
        notificationRepository.deleteAll();
        alertStateRepository.deleteAll();
        budgetSettingRepository.deleteAll();
        userPreferenceRepository.deleteAll();
        goalContributionRepository.deleteAll();
        savingsGoalRepository.deleteAll();
        budgetRepository.deleteAll();
        transactionRepository.deleteAll();
        revokedTokenRepository.deleteAll();
        userRepository.deleteAll();
    }
}
