package com.smartfinancemanager.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartfinancemanager.dto.BudgetRequest;
import com.smartfinancemanager.dto.BudgetSettingRequest;
import com.smartfinancemanager.dto.GoalContributionRequest;
import com.smartfinancemanager.dto.RegisterRequest;
import com.smartfinancemanager.dto.SavingsGoalRequest;
import com.smartfinancemanager.dto.TransactionRequest;
import com.smartfinancemanager.enums.GoalStatus;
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

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class DashboardAndAnalyticsIntegrationTest {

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
    void emptyDatabase_returnsZeroedMetricsAndEmptyCollections() throws Exception {
        String token = registerAndGetToken("EmptyUser", "empty.dash@example.com");

        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalIncome").value(0.00))
                .andExpect(jsonPath("$.totalExpenses").value(0.00))
                .andExpect(jsonPath("$.remainingBalance").value(0.00))
                .andExpect(jsonPath("$.plannedSpendableAmount").value(0.00))
                .andExpect(jsonPath("$.totalSavingsGoal").value(0.00))
                .andExpect(jsonPath("$.currentMonthIncome").value(0.00))
                .andExpect(jsonPath("$.currentMonthExpenses").value(0.00))
                .andExpect(jsonPath("$.activeBudgetCount").value(0))
                .andExpect(jsonPath("$.activeSavingsGoalsCount").value(0))
                .andExpect(jsonPath("$.unreadNotificationCount").value(0))
                .andExpect(jsonPath("$.budgets", hasSize(0)))
                .andExpect(jsonPath("$.savingsGoals", hasSize(0)))
                .andExpect(jsonPath("$.recentTransactions", hasSize(0)));

        mockMvc.perform(get("/api/v1/analytics/overview")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalIncome").value(0.00))
                .andExpect(jsonPath("$.totalExpenses").value(0.00))
                .andExpect(jsonPath("$.netCashFlow").value(0.00))
                .andExpect(jsonPath("$.savingsRate").value(0.00))
                .andExpect(jsonPath("$.topExpenseCategories", hasSize(0)));

        mockMvc.perform(get("/api/v1/analytics/categories")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalExpenses").value(0.00))
                .andExpect(jsonPath("$.categories", hasSize(0)));

        mockMvc.perform(get("/api/v1/analytics/monthly")
                        .param("months", "3")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].income").value(0.00))
                .andExpect(jsonPath("$[0].expenses").value(0.00));

        mockMvc.perform(get("/api/v1/analytics/cashflow")
                        .param("months", "3")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalInflow").value(0.00))
                .andExpect(jsonPath("$.totalOutflow").value(0.00))
                .andExpect(jsonPath("$.monthlyCashFlow", hasSize(3)));
    }

    @Test
    void dashboardSummary_aggregatesTransactionsBudgetsGoalsSettingsNotificationsAndReflectsUpdates() throws Exception {
        String token = registerAndGetToken("Alice", "alice.dash@example.com");
        LocalDate now = LocalDate.now();
        LocalDate currentMonthDate = now.withDayOfMonth(Math.min(now.getDayOfMonth(), 15));
        LocalDate prevMonthDate = currentMonthDate.minusMonths(1);

        // Configure budget setting with spending warning threshold so notifications trigger
        BudgetSettingRequest settingReq = new BudgetSettingRequest(
                SavingsGoalType.FIXED_AMOUNT,
                new BigDecimal("15000.00"),
                null,
                new BigDecimal("5000.00"),
                new BigDecimal("10000.00"),
                PeriodType.MONTHLY
        );
        mockMvc.perform(put("/api/v1/settings/budget")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(settingReq)))
                .andExpect(status().isOk());

        // Previous month transactions (included in all-time, excluded from current month)
        createTx(token, "Nov Salary", "50000.00", TransactionType.INCOME, "Salary", prevMonthDate);
        createTx(token, "Nov Bills", "4000.00", TransactionType.EXPENSE, "Bills", prevMonthDate);

        // Current month transactions
        createTx(token, "Dec Salary", "60000.00", TransactionType.INCOME, "Salary", currentMonthDate.withDayOfMonth(1));
        long foodTxId = createTx(token, "Groceries", "3500.00", TransactionType.EXPENSE, "Food", currentMonthDate);
        createTx(token, "Cab Rides", "2500.00", TransactionType.EXPENSE, "Transport", currentMonthDate);

        // Budgets for current month (one over-budget, one under-budget)
        createBudget(token, "Food", "3000.00", now.getMonthValue(), now.getYear());
        createBudget(token, "Transport", "5000.00", now.getMonthValue(), now.getYear());

        // Savings goals: 1 active, 1 completed (completed should NOT count as active)
        long activeGoalId = createGoal(token, "Emergency fund", "100000.00", LocalDate.of(2027, 6, 30), null);
        addContribution(token, activeGoalId, "40000.00", currentMonthDate);

        long completedGoalId = createGoal(token, "Headphones", "5000.00", LocalDate.of(2027, 1, 1), null);
        addContribution(token, completedGoalId, "5000.00", currentMonthDate);

        // Verify dashboard summary
        // All-time income = 110000, expenses = 10000, remaining = 100000
        // Current month income = 60000, expenses = 6000, plannedSpendable = 60000 - 15000 = 45000
        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalIncome").value(110000.00))
                .andExpect(jsonPath("$.totalExpenses").value(10000.00))
                .andExpect(jsonPath("$.remainingBalance").value(100000.00))
                .andExpect(jsonPath("$.currentMonthIncome").value(60000.00))
                .andExpect(jsonPath("$.currentMonthExpenses").value(6000.00))
                .andExpect(jsonPath("$.currentMonthRemainingBalance").value(54000.00))
                .andExpect(jsonPath("$.totalSavingsGoal").value(15000.00))
                .andExpect(jsonPath("$.plannedSpendableAmount").value(45000.00))
                .andExpect(jsonPath("$.activeBudgetCount").value(2))
                .andExpect(jsonPath("$.activeSavingsGoalsCount").value(1))
                .andExpect(jsonPath("$.unreadNotificationCount").value(1))
                .andExpect(jsonPath("$.spendingWarningTriggered").value(true))
                .andExpect(jsonPath("$.budgets", hasSize(2)))
                .andExpect(jsonPath("$.budgets[0].category").value("Food & Dining"))
                .andExpect(jsonPath("$.budgets[0].spent").value(3500.00))
                .andExpect(jsonPath("$.budgets[0].remaining").value(-500.00))
                .andExpect(jsonPath("$.budgets[0].overBudget").value(true))
                .andExpect(jsonPath("$.savingsGoals", hasSize(1)))
                .andExpect(jsonPath("$.savingsGoals[0].goalName").value("Emergency fund"))
                .andExpect(jsonPath("$.savingsGoals[0].savedAmount").value(40000.00))
                .andExpect(jsonPath("$.savingsGoals[0].remainingAmount").value(60000.00))
                .andExpect(jsonPath("$.savingsGoals[0].progressPercentage").value(40.00))
                .andExpect(jsonPath("$.recentTransactions", hasSize(5)));

        // Edit and delete transaction -> dashboard reflects changes immediately
        TransactionRequest updatedFood = new TransactionRequest(
                "Groceries Updated",
                new BigDecimal("1500.00"),
                TransactionType.EXPENSE,
                "Food",
                currentMonthDate,
                null
        );
        mockMvc.perform(put("/api/v1/transactions/{id}", foodTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatedFood)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentMonthExpenses").value(4000.00))
                .andExpect(jsonPath("$.budgets[0].spent").value(1500.00))
                .andExpect(jsonPath("$.budgets[0].overBudget").value(false))
                .andExpect(jsonPath("$.spendingWarningTriggered").value(false));

        mockMvc.perform(delete("/api/v1/transactions/{id}", foodTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentMonthExpenses").value(2500.00));
    }

    @Test
    void analyticsEndpoints_computeOverviewMonthlyCategoriesCashflowWithFiltersAndIsolation() throws Exception {
        String aliceToken = registerAndGetToken("Alice", "alice.analytics@example.com");
        String bobToken = registerAndGetToken("Bob", "bob.analytics@example.com");

        // Bob's data must NEVER appear in Alice's analytics
        createTx(bobToken, "Bob Income", "99999.00", TransactionType.INCOME, "Salary", LocalDate.of(2026, 12, 1));
        createTx(bobToken, "Bob Expense", "44444.00", TransactionType.EXPENSE, "Shopping", LocalDate.of(2026, 12, 5));

        // Alice Nov 2026: Income 50000, Expenses 20000 -> Net 30000
        createTx(aliceToken, "Nov Salary", "50000.00", TransactionType.INCOME, "Salary", LocalDate.of(2026, 11, 1));
        createTx(aliceToken, "Nov Food", "12000.00", TransactionType.EXPENSE, "Food", LocalDate.of(2026, 11, 10));
        createTx(aliceToken, "Nov Rent", "8000.00", TransactionType.EXPENSE, "Bills", LocalDate.of(2026, 11, 15));

        // Alice Dec 2026: Income 80000, Expenses 20000 -> Net 60000 (+60% income, 0% expense, +100% net cash flow)
        createTx(aliceToken, "Dec Salary", "80000.00", TransactionType.INCOME, "Salary", LocalDate.of(2026, 12, 1));
        createTx(aliceToken, "Dec Food", "10000.00", TransactionType.EXPENSE, "Food", LocalDate.of(2026, 12, 5));
        createTx(aliceToken, "Dec Shopping", "6000.00", TransactionType.EXPENSE, "Shopping", LocalDate.of(2026, 12, 6));
        createTx(aliceToken, "Dec Transport", "4000.00", TransactionType.EXPENSE, "Transport", LocalDate.of(2026, 12, 8));

        // 1. Overview for Dec 2026 vs Nov 2026
        mockMvc.perform(get("/api/v1/analytics/overview")
                        .param("month", "12")
                        .param("year", "2026")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalIncome").value(80000.00))
                .andExpect(jsonPath("$.totalExpenses").value(20000.00))
                .andExpect(jsonPath("$.netCashFlow").value(60000.00))
                .andExpect(jsonPath("$.savingsRate").value(75.00))
                .andExpect(jsonPath("$.previousPeriodIncome").value(50000.00))
                .andExpect(jsonPath("$.previousPeriodExpenses").value(20000.00))
                .andExpect(jsonPath("$.previousPeriodNetCashFlow").value(30000.00))
                .andExpect(jsonPath("$.incomeChangePercentage").value(60.00))
                .andExpect(jsonPath("$.expenseChangePercentage").value(0.00))
                .andExpect(jsonPath("$.netCashFlowChangePercentage").value(100.00))
                .andExpect(jsonPath("$.allTimeIncome").value(130000.00))
                .andExpect(jsonPath("$.allTimeExpenses").value(40000.00))
                .andExpect(jsonPath("$.topExpenseCategories", hasSize(3)));

        // 2. Category breakdown for Dec 2026 (excludes INCOME, computes exact % and colors)
        mockMvc.perform(get("/api/v1/analytics/categories")
                        .param("month", "12")
                        .param("year", "2026")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalExpenses").value(20000.00))
                .andExpect(jsonPath("$.categories", hasSize(3)))
                .andExpect(jsonPath("$.categories[0].category").value("Food & Dining"))
                .andExpect(jsonPath("$.categories[0].amount").value(10000.00))
                .andExpect(jsonPath("$.categories[0].percentage").value(50.00))
                .andExpect(jsonPath("$.categories[0].color").value("#8b7cf6"))
                .andExpect(jsonPath("$.categories[1].category").value("Shopping"))
                .andExpect(jsonPath("$.categories[1].percentage").value(30.00))
                .andExpect(jsonPath("$.categories[2].category").value("Transport"))
                .andExpect(jsonPath("$.categories[2].percentage").value(20.00));

        // 3. Monthly trends with date-range filtering (Oct..Dec 2026, Oct zero-filled)
        mockMvc.perform(get("/api/v1/analytics/monthly")
                        .param("startDate", "2026-10-01")
                        .param("endDate", "2026-12-31")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].periodKey").value("2026-10"))
                .andExpect(jsonPath("$[0].income").value(0.00))
                .andExpect(jsonPath("$[0].expenses").value(0.00))
                .andExpect(jsonPath("$[1].periodKey").value("2026-11"))
                .andExpect(jsonPath("$[1].income").value(50000.00))
                .andExpect(jsonPath("$[1].expenses").value(20000.00))
                .andExpect(jsonPath("$[1].netSavings").value(30000.00))
                .andExpect(jsonPath("$[2].periodKey").value("2026-12"))
                .andExpect(jsonPath("$[2].income").value(80000.00))
                .andExpect(jsonPath("$[2].netSavings").value(60000.00))
                .andExpect(jsonPath("$[2].savingsRate").value(75.00));

        // 4. Cashflow endpoint with date-range filtering
        mockMvc.perform(get("/api/v1/analytics/cashflow")
                        .param("startDate", "2026-11-01")
                        .param("endDate", "2026-12-31")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalInflow").value(130000.00))
                .andExpect(jsonPath("$.totalOutflow").value(40000.00))
                .andExpect(jsonPath("$.netCashFlow").value(90000.00))
                .andExpect(jsonPath("$.monthlyCashFlow", hasSize(2)));

        // Invalid date range rejected
        mockMvc.perform(get("/api/v1/analytics/overview")
                        .param("startDate", "2026-12-31")
                        .param("endDate", "2026-11-01")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    void dashboardAndAnalyticsEndpoints_requireAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/dashboard/summary")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/analytics/overview")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/analytics/monthly")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/analytics/categories")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/analytics/cashflow")).andExpect(status().isUnauthorized());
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

    private void createBudget(String token, String category, String limit, int month, int year) throws Exception {
        BudgetRequest request = new BudgetRequest(category, new BigDecimal(limit), month, year);
        mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    private long createGoal(
            String token,
            String name,
            String target,
            LocalDate targetDate,
            GoalStatus status
    ) throws Exception {
        SavingsGoalRequest request = new SavingsGoalRequest(name, new BigDecimal(target), targetDate, status);
        MvcResult result = mockMvc.perform(post("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    private void addContribution(String token, long goalId, String amount, LocalDate date) throws Exception {
        GoalContributionRequest request = new GoalContributionRequest(new BigDecimal(amount), date, null);
        mockMvc.perform(post("/api/v1/goals/{id}/contributions", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }
}
