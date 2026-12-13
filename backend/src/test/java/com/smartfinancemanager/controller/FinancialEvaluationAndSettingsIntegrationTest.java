package com.smartfinancemanager.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartfinancemanager.dto.BudgetSettingRequest;
import com.smartfinancemanager.dto.RegisterRequest;
import com.smartfinancemanager.dto.TransactionRequest;
import com.smartfinancemanager.dto.UserPreferenceRequest;
import com.smartfinancemanager.entity.AlertState;
import com.smartfinancemanager.enums.AlertType;
import com.smartfinancemanager.enums.NotificationType;
import com.smartfinancemanager.enums.PeriodType;
import com.smartfinancemanager.enums.SavingsGoalType;
import com.smartfinancemanager.enums.TransactionType;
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
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class FinancialEvaluationAndSettingsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AlertStateRepository alertStateRepository;

    @Autowired
    private BudgetSettingRepository budgetSettingRepository;

    @Autowired
    private UserPreferenceRepository userPreferenceRepository;

    @Autowired
    private GoalContributionRepository goalContributionRepository;

    @Autowired
    private SavingsGoalRepository savingsGoalRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private RevokedTokenRepository revokedTokenRepository;

    @Autowired
    private UserRepository userRepository;

    @BeforeEach
    void setUp() {
        cleanDatabase();
    }

    @AfterEach
    void tearDown() {
        cleanDatabase();
    }

    private void cleanDatabase() {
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

    @Test
    void fixedAndPercentageSavingsGoals_computePlannedSpendableAndClampNegativeBudgetWithWarning() throws Exception {
        String token = registerAndGetToken("Alice", "alice.eval@example.com");
        LocalDate today = LocalDate.now();

        createTx(token, "Salary", "10000.00", TransactionType.INCOME, "Salary", today);
        createTx(token, "Groceries", "2000.00", TransactionType.EXPENSE, "Food", today);

        // 1 & 3. Fixed savings goal (accepting "FIXED" JSON alias): 10000 - 5000 = 5000
        String fixedAliasJson = """
                {
                  "savingsGoalType": "FIXED",
                  "savingsGoalAmount": 5000.00,
                  "spendingWarningThreshold": 6000.00,
                  "minimumSavingsFloor": 3000.00,
                  "periodType": "MONTHLY"
                }
                """;
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(fixedAliasJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savingsGoalType").value("FIXED_AMOUNT"))
                .andExpect(jsonPath("$.currentPeriodEvaluation.totalIncome").value(10000.00))
                .andExpect(jsonPath("$.currentPeriodEvaluation.totalExpenses").value(2000.00))
                .andExpect(jsonPath("$.currentPeriodEvaluation.remainingBalance").value(8000.00))
                .andExpect(jsonPath("$.currentPeriodEvaluation.savingsGoal").value(5000.00))
                .andExpect(jsonPath("$.currentPeriodEvaluation.plannedSpendableAmount").value(5000.00))
                .andExpect(jsonPath("$.currentPeriodEvaluation.savingsGoalExceedsIncome").value(false))
                .andExpect(jsonPath("$.impactExplanation").isNotEmpty());

        // 2. Percentage savings goal: 25% of 10000 = 2500 -> plannedSpendable = 7500
        BudgetSettingRequest pctRequest = new BudgetSettingRequest(
                SavingsGoalType.PERCENTAGE,
                null,
                new BigDecimal("25.00"),
                new BigDecimal("6000.00"),
                new BigDecimal("3000.00"),
                PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pctRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savingsGoalType").value("PERCENTAGE"))
                .andExpect(jsonPath("$.currentPeriodEvaluation.savingsGoal").value(2500.00))
                .andExpect(jsonPath("$.currentPeriodEvaluation.plannedSpendableAmount").value(7500.00));

        // 4. Savings goal exceeding income -> validationWarning, plannedSpendableAmount = 0.00 (never negative)
        BudgetSettingRequest exceedsRequest = new BudgetSettingRequest(
                SavingsGoalType.FIXED_AMOUNT,
                new BigDecimal("15000.00"),
                null,
                null,
                null,
                PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(exceedsRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentPeriodEvaluation.savingsGoalExceedsIncome").value(true))
                .andExpect(jsonPath("$.currentPeriodEvaluation.plannedSpendableAmount").value(0.00))
                .andExpect(jsonPath("$.currentPeriodEvaluation.validationWarning").isNotEmpty());

        // Validation errors for negative amount or >100 percentage
        BudgetSettingRequest invalidPct = new BudgetSettingRequest(
                SavingsGoalType.PERCENTAGE, null, new BigDecimal("120.00"), null, null, PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidPct)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.savingsGoalPercentage").exists());
    }

    @Test
    void independentAndCoincidingThresholds_preventDuplicatesAndSupportNewPeriodAndExplicitReset() throws Exception {
        String token = registerAndGetToken("Bob", "bob.eval@example.com");
        LocalDate currentMonthDate = LocalDate.now().withDayOfMonth(10);

        createTx(token, "Salary", "10000.00", TransactionType.INCOME, "Salary", currentMonthDate.withDayOfMonth(1));

        // 7. Independent threshold: spendingWarning=8000, minimumSavingsFloor=6000
        BudgetSettingRequest settings = new BudgetSettingRequest(
                SavingsGoalType.FIXED_AMOUNT,
                new BigDecimal("2000.00"),
                null,
                new BigDecimal("8000.00"),
                new BigDecimal("6000.00"),
                PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(settings)))
                .andExpect(status().isOk());

        // Expense 5000 -> remaining = 5000 (< 6000 floor), totalExpenses = 5000 (< 8000 warning)
        // Only SAVINGS_FLOOR_ALERT triggers independently
        createTx(token, "Rent", "5000.00", TransactionType.EXPENSE, "Bills", currentMonthDate);

        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].type").value("SAVINGS_FLOOR_ALERT"))
                .andExpect(jsonPath("$[0].thresholdAmount").value(6000.00))
                .andExpect(jsonPath("$[0].currentAmount").value(5000.00))
                .andExpect(jsonPath("$[0].read").value(false));

        // 8 & 9. Next expense 3500 -> totalExpenses = 8500 (>= 8000 warning), remaining = 1500 (< 6000 floor)
        // SPENDING_WARNING triggers; SAVINGS_FLOOR_ALERT is NOT duplicated
        createTx(token, "Laptop Repair", "3500.00", TransactionType.EXPENSE, "Shopping", currentMonthDate);

        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].type").value("SPENDING_WARNING"))
                .andExpect(jsonPath("$[0].thresholdAmount").value(8000.00))
                .andExpect(jsonPath("$[0].currentAmount").value(8500.00));

        // Another expense in same period must NOT create duplicate notifications
        createTx(token, "Coffee", "500.00", TransactionType.EXPENSE, "Food", currentMonthDate);
        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        // 10. New-period alert reset: next month gets fresh AlertStates and can trigger independently
        LocalDate nextMonthDate = currentMonthDate.plusMonths(1);
        createTx(token, "Next Month Expense", "8500.00", TransactionType.EXPENSE, "Shopping", nextMonthDate);
        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)));

        // 11. Explicit budget reset clears alert states (test resetSettings=false to verify re-triggering)
        mockMvc.perform(post("/api/v1/settings/budget/reset")
                        .param("resetSettings", "false")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spendingWarningThreshold").value(8000.00));

        assertThat(alertStateRepository.findAll()).isEmpty();

        // Triggering again after explicit reset creates new notifications
        createTx(token, "Post-Reset Expense", "200.00", TransactionType.EXPENSE, "Food", currentMonthDate);
        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(6)));

        // Full budget reset resets settings to defaults and clears AlertStates
        mockMvc.perform(post("/api/v1/settings/budget/reset")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savingsGoalType").value("FIXED_AMOUNT"))
                .andExpect(jsonPath("$.savingsGoalAmount").value(0.00))
                .andExpect(jsonPath("$.spendingWarningThreshold").doesNotExist())
                .andExpect(jsonPath("$.minimumSavingsFloor").doesNotExist());

        assertThat(alertStateRepository.findAll()).isEmpty();
    }

    @Test
    void coincidingThresholds_triggerSimultaneouslyOnSingleExpense() throws Exception {
        String token = registerAndGetToken("Cara", "cara.eval@example.com");
        LocalDate today = LocalDate.now();

        createTx(token, "Income", "10000.00", TransactionType.INCOME, "Salary", today);

        BudgetSettingRequest settings = new BudgetSettingRequest(
                SavingsGoalType.FIXED_AMOUNT,
                new BigDecimal("2000.00"),
                null,
                new BigDecimal("5000.00"),
                new BigDecimal("6000.00"),
                PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(settings)))
                .andExpect(status().isOk());

        // Single expense of 5500 breaches BOTH spendingWarning (5500 >= 5000) and savingsFloor (4500 < 6000)
        createTx(token, "Major Purchase", "5500.00", TransactionType.EXPENSE, "Shopping", today);

        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        assertThat(alertStateRepository.findAll())
                .extracting(AlertState::getAlertType, AlertState::isTriggered)
                .containsExactlyInAnyOrder(
                        org.assertj.core.groups.Tuple.tuple(AlertType.SPENDING_WARNING, true),
                        org.assertj.core.groups.Tuple.tuple(AlertType.SAVINGS_FLOOR_ALERT, true)
                );
    }

    @Test
    void transactionEditDeleteLateIncomeAndPastDatedTransactions_keepAlertsConsistent() throws Exception {
        String token = registerAndGetToken("Dave", "dave.eval@example.com");
        LocalDate currentDate = LocalDate.now().withDayOfMonth(15);
        LocalDate pastDate = currentDate.minusMonths(2);
        String currentKey = currentDate.getYear() + "-" + String.format("%02d", currentDate.getMonthValue());
        String pastKey = pastDate.getYear() + "-" + String.format("%02d", pastDate.getMonthValue());

        BudgetSettingRequest settings = new BudgetSettingRequest(
                SavingsGoalType.FIXED_AMOUNT,
                new BigDecimal("1000.00"),
                null,
                new BigDecimal("5000.00"),
                new BigDecimal("3000.00"),
                PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(settings)))
                .andExpect(status().isOk());

        // 13. Late income handling: expense added before income triggers savings floor alert
        long expenseId = createTx(token, "Initial Expense", "6000.00", TransactionType.EXPENSE, "Shopping", currentDate);
        assertThat(alertStateRepository.findAll())
                .extracting(AlertState::getAlertType, AlertState::getPeriodKey, AlertState::isTriggered)
                .containsExactlyInAnyOrder(
                        org.assertj.core.groups.Tuple.tuple(AlertType.SPENDING_WARNING, currentKey, true),
                        org.assertj.core.groups.Tuple.tuple(AlertType.SAVINGS_FLOOR_ALERT, currentKey, true)
                );

        // Late income 15000 arrives -> remainingBalance = 9000 >= 3000 -> SAVINGS_FLOOR_ALERT becomes false
        createTx(token, "Late Salary", "15000.00", TransactionType.INCOME, "Salary", currentDate);
        AlertState floorState = alertStateRepository
                .findByUserIdAndAlertTypeAndPeriodTypeAndPeriodKey(
                        userRepository.findByEmailIgnoreCase("dave.eval@example.com").orElseThrow().getId(),
                        AlertType.SAVINGS_FLOOR_ALERT,
                        PeriodType.MONTHLY,
                        currentKey
                )
                .orElseThrow();
        assertThat(floorState.isTriggered()).isFalse();

        // 12. Edit expense down to 2000 -> SPENDING_WARNING becomes false
        TransactionRequest editExpense = new TransactionRequest(
                "Reduced Expense",
                new BigDecimal("2000.00"),
                TransactionType.EXPENSE,
                "Shopping",
                currentDate,
                null
        );
        mockMvc.perform(put("/api/v1/transactions/{id}", expenseId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(editExpense)))
                .andExpect(status().isOk());

        AlertState warningState = alertStateRepository
                .findByUserIdAndAlertTypeAndPeriodTypeAndPeriodKey(
                        userRepository.findByEmailIgnoreCase("dave.eval@example.com").orElseThrow().getId(),
                        AlertType.SPENDING_WARNING,
                        PeriodType.MONTHLY,
                        currentKey
                )
                .orElseThrow();
        assertThat(warningState.isTriggered()).isFalse();

        // 14. Past-dated transaction applies to its own period key without changing currentKey
        long pastTxId = createTx(token, "Past Expense", "5500.00", TransactionType.EXPENSE, "Bills", pastDate);
        AlertState pastWarningState = alertStateRepository
                .findByUserIdAndAlertTypeAndPeriodTypeAndPeriodKey(
                        userRepository.findByEmailIgnoreCase("dave.eval@example.com").orElseThrow().getId(),
                        AlertType.SPENDING_WARNING,
                        PeriodType.MONTHLY,
                        pastKey
                )
                .orElseThrow();
        assertThat(pastWarningState.isTriggered()).isTrue();
        assertThat(warningState.isTriggered()).isFalse();

        // Delete past-dated transaction -> clears pastKey alert state
        mockMvc.perform(delete("/api/v1/transactions/{id}", pastTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        AlertState clearedPastState = alertStateRepository
                .findByUserIdAndAlertTypeAndPeriodTypeAndPeriodKey(
                        userRepository.findByEmailIgnoreCase("dave.eval@example.com").orElseThrow().getId(),
                        AlertType.SPENDING_WARNING,
                        PeriodType.MONTHLY,
                        pastKey
                )
                .orElseThrow();
        assertThat(clearedPastState.isTriggered()).isFalse();
    }

    @Test
    void notificationsReadOperationsPreferencesAndUserIsolation_workEndToEnd() throws Exception {
        String aliceToken = registerAndGetToken("Alice", "alice.notif@example.com");
        String bobToken = registerAndGetToken("Bob", "bob.notif@example.com");
        LocalDate today = LocalDate.now();

        // Default preferences
        mockMvc.perform(get("/api/v1/settings/preferences")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currency").value("INR"))
                .andExpect(jsonPath("$.notificationsEnabled").value(true))
                .andExpect(jsonPath("$.appearance").value("Light"));

        // Configure Alice thresholds & trigger 2 notifications
        BudgetSettingRequest settings = new BudgetSettingRequest(
                SavingsGoalType.FIXED_AMOUNT,
                new BigDecimal("1000.00"),
                null,
                new BigDecimal("4000.00"),
                new BigDecimal("2000.00"),
                PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(settings)))
                .andExpect(status().isOk());

        createTx(aliceToken, "Salary", "5000.00", TransactionType.INCOME, "Salary", today);
        createTx(aliceToken, "Big Spend", "4500.00", TransactionType.EXPENSE, "Shopping", today);

        MvcResult listResult = mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andReturn();
        long firstNotifId = objectMapper.readTree(listResult.getResponse().getContentAsString()).get(0).get("id").asLong();

        mockMvc.perform(get("/api/v1/notifications/unread-count")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(2));

        // 17. User isolation: Bob cannot mark Alice's notification read & sees 0 notifications
        mockMvc.perform(patch("/api/v1/notifications/{id}/read", firstNotifId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        // 15. Mark one read, then mark all read
        mockMvc.perform(patch("/api/v1/notifications/{id}/read", firstNotifId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.read").value(true))
                .andExpect(jsonPath("$.readAt").isNotEmpty());

        mockMvc.perform(get("/api/v1/notifications")
                        .param("unreadOnly", "true")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(patch("/api/v1/notifications/read-all")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.markedCount").value(1));

        mockMvc.perform(get("/api/v1/notifications/unread-count")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(0));

        // 16. Disable notifications in user preferences & verify new period alert does NOT create notification
        UserPreferenceRequest disableNotifs = new UserPreferenceRequest("USD", false, "Dark");
        mockMvc.perform(put("/api/v1/settings/preferences")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(disableNotifs)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currency").value("USD"))
                .andExpect(jsonPath("$.notificationsEnabled").value(false))
                .andExpect(jsonPath("$.appearance").value("Dark"));

        createTx(aliceToken, "Next Month Spend", "4500.00", TransactionType.EXPENSE, "Shopping", today.plusMonths(1));

        // Still only the original 2 notifications exist, even though AlertState was stored for next month
        mockMvc.perform(get("/api/v1/notifications")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
        assertThat(alertStateRepository.findAll()).hasSizeGreaterThanOrEqualTo(3);

        // Unauthenticated requests rejected
        mockMvc.perform(get("/api/v1/settings/budget")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/settings/preferences")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/notifications")).andExpect(status().isUnauthorized());
    }

    @Test
    void concurrentFirstAccessToPreferencesAndBudgetSettings_isIdempotentAndSafe() throws Exception {
        String token = registerAndGetToken("Concurrent User", "concurrent.settings@example.com");

        java.util.concurrent.ExecutorService pool = java.util.concurrent.Executors.newFixedThreadPool(4);
        java.util.concurrent.CountDownLatch ready = new java.util.concurrent.CountDownLatch(4);
        java.util.concurrent.CountDownLatch start = new java.util.concurrent.CountDownLatch(1);
        java.util.List<java.util.concurrent.Future<Integer>> futures = new java.util.ArrayList<>();

        for (int i = 0; i < 4; i++) {
            final boolean prefs = (i % 2 == 0);
            futures.add(pool.submit(() -> {
                ready.countDown();
                start.await();
                return mockMvc.perform(get(prefs ? "/api/v1/settings/preferences" : "/api/v1/settings/budget")
                                .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                        .andReturn()
                        .getResponse()
                        .getStatus();
            }));
        }

        ready.await();
        start.countDown();
        for (java.util.concurrent.Future<Integer> future : futures) {
            assertThat(future.get()).isEqualTo(200);
        }
        pool.shutdownNow();
    }

    private String registerAndGetToken(String name, String email) throws Exception {
        RegisterRequest register = new RegisterRequest(name, email, "StrongPass123!");
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }

    private long createTx(
            String token,
            String title,
            String amount,
            TransactionType type,
            String category,
            LocalDate date
    ) throws Exception {
        TransactionRequest request = new TransactionRequest(
                title,
                new BigDecimal(amount),
                type,
                category,
                date,
                null
        );
        MvcResult result = mockMvc.perform(post("/api/v1/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("id").asLong();
    }
}
