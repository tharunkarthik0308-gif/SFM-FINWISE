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
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

@Component
@Profile("test")
class IntegrationTestCleaner {

    static final String REQUIRED_TEST_DATABASE = "smart_finance_manager_test";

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
    private final JdbcTemplate jdbcTemplate;
    private final Environment environment;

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
            UserRepository userRepository,
            JdbcTemplate jdbcTemplate,
            Environment environment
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
        this.jdbcTemplate = jdbcTemplate;
        this.environment = environment;
    }

    @Transactional
    void cleanAllTestTables() {
        assertIsolatedTestDatabase();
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

    void assertIsolatedTestDatabase() {
        boolean testProfileActive = Arrays.asList(environment.getActiveProfiles()).contains("test");
        if (!testProfileActive) {
            throw new IllegalStateException(
                    "Refusing destructive test cleanup: Spring 'test' profile is not active."
            );
        }

        String activeDatabase = jdbcTemplate.queryForObject("SELECT current_database()", String.class);
        verifyDatabaseName(activeDatabase);
    }

    static void verifyDatabaseName(String databaseName) {
        if (!REQUIRED_TEST_DATABASE.equals(databaseName)) {
            throw new IllegalStateException(
                    "Refusing destructive test cleanup against database '" + databaseName
                            + "'. Expected isolated test database '" + REQUIRED_TEST_DATABASE + "'."
            );
        }
    }
}
