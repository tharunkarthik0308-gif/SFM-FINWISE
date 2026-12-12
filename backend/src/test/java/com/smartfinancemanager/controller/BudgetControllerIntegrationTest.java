package com.smartfinancemanager.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartfinancemanager.dto.BudgetRequest;
import com.smartfinancemanager.dto.RegisterRequest;
import com.smartfinancemanager.dto.TransactionRequest;
import com.smartfinancemanager.entity.Budget;
import com.smartfinancemanager.enums.TransactionType;
import com.smartfinancemanager.repository.BudgetRepository;
import com.smartfinancemanager.repository.RevokedTokenRepository;
import com.smartfinancemanager.repository.TransactionRepository;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class BudgetControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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
        budgetRepository.deleteAll();
        transactionRepository.deleteAll();
        revokedTokenRepository.deleteAll();
        userRepository.deleteAll();
    }

    @AfterEach
    void tearDown() {
        budgetRepository.deleteAll();
        transactionRepository.deleteAll();
        revokedTokenRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void createAndRetrieveBudget_persistsInPostgresWithFrontendCompatibleFieldsAndEmptyMonthZeroSpent() throws Exception {
        String token = registerAndGetToken("Alice", "alice.budget@example.com");

        BudgetRequest request = new BudgetRequest("Food", new BigDecimal("10000.00"), 12, 2026);

        MvcResult result = mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.category").value("Food & Dining"))
                .andExpect(jsonPath("$.monthlyLimit").value(10000.00))
                .andExpect(jsonPath("$.spent").value(0.00))
                .andExpect(jsonPath("$.remaining").value(10000.00))
                .andExpect(jsonPath("$.percentageUsed").value(0.00))
                .andExpect(jsonPath("$.overBudget").value(false))
                .andExpect(jsonPath("$.month").value(12))
                .andExpect(jsonPath("$.year").value(2026))
                .andExpect(jsonPath("$.color").value("#8b7cf6"))
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.updatedAt").isNotEmpty())
                .andReturn();

        long budgetId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
        Budget persisted = budgetRepository.findById(budgetId).orElseThrow();
        assertThat(persisted.getCategory()).isEqualTo("Food & Dining");
        assertThat(persisted.getMonthlyLimit()).isEqualByComparingTo("10000.00");
        assertThat(persisted.getMonth()).isEqualTo(12);
        assertThat(persisted.getYear()).isEqualTo(2026);

        mockMvc.perform(get("/api/v1/budgets/{id}", budgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(budgetId))
                .andExpect(jsonPath("$.spent").value(0.00));
    }

    @Test
    void createBudget_preventsDuplicatesAndRejectsInvalidPayloads() throws Exception {
        String token = registerAndGetToken("Bob", "bob.budget@example.com");

        BudgetRequest foodAlias = new BudgetRequest("Food", new BigDecimal("8000.00"), 12, 2026);
        mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(foodAlias)))
                .andExpect(status().isCreated());

        // Same category via canonical name for same month/year must fail with 409 Conflict
        BudgetRequest duplicateCanonical = new BudgetRequest("Food & Dining", new BigDecimal("9000.00"), 12, 2026);
        mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicateCanonical)))
                .andExpect(status().isConflict());

        // Different month (future period) and past period are allowed
        mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new BudgetRequest("Food", new BigDecimal("9000.00"), 1, 2027))))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new BudgetRequest("Food", new BigDecimal("7000.00"), 11, 2025))))
                .andExpect(status().isCreated());

        // Validation errors (blank category, non-positive limit, invalid month)
        BudgetRequest invalid = new BudgetRequest(" ", new BigDecimal("0.00"), 13, 2026);
        mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.category").exists())
                .andExpect(jsonPath("$.validationErrors.monthlyLimit").exists())
                .andExpect(jsonPath("$.validationErrors.month").exists());
    }

    @Test
    void budgetCalculations_excludeIncomeCountExpensesDetectOverBudgetAndFilterByMonthAndYear() throws Exception {
        String token = registerAndGetToken("Cara", "cara.budget@example.com");

        // Create budgets across periods
        createBudget(token, "Food", "10000.00", 12, 2026);
        createBudget(token, "Transport", "3000.00", 12, 2026);
        createBudget(token, "Other", "5000.00", 12, 2026);
        createBudget(token, "Food", "6000.00", 11, 2026);
        createBudget(token, "Bills", "4000.00", 1, 2027);

        // Dec 2026 Food expenses: 2850 + 3620 = 6470 -> 64.70%, remaining 3530.00
        createTx(token, "Groceries", "2850.00", TransactionType.EXPENSE, "Food", LocalDate.of(2026, 12, 3));
        createTx(token, "Restaurant", "3620.00", TransactionType.EXPENSE, "Food & Dining", LocalDate.of(2026, 12, 15));

        // Dec 2026 Transport expenses: 1200 + 2550 = 3750 -> 125.00%, remaining -750.00, overBudget = true
        createTx(token, "Metro Pass", "1200.00", TransactionType.EXPENSE, "Transport", LocalDate.of(2026, 12, 2));
        createTx(token, "Airport Cab", "2550.00", TransactionType.EXPENSE, "Transport", LocalDate.of(2026, 12, 18));

        // Income transactions must NEVER count toward budget spent (even with category "Other")
        createTx(token, "Bonus Income", "20000.00", TransactionType.INCOME, "Other", LocalDate.of(2026, 12, 10));
        createTx(token, "Salary", "65000.00", TransactionType.INCOME, "Salary", LocalDate.of(2026, 12, 1));

        // Nov 2026 Food expense (should only count in Nov 2026, not Dec 2026)
        createTx(token, "Nov Dinner", "2000.00", TransactionType.EXPENSE, "Food", LocalDate.of(2026, 11, 20));

        // Filter by month=12, year=2026 (ordered alphabetically by category)
        mockMvc.perform(get("/api/v1/budgets")
                        .param("month", "12")
                        .param("year", "2026")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].category").value("Food & Dining"))
                .andExpect(jsonPath("$[0].spent").value(6470.00))
                .andExpect(jsonPath("$[0].remaining").value(3530.00))
                .andExpect(jsonPath("$[0].percentageUsed").value(64.70))
                .andExpect(jsonPath("$[0].overBudget").value(false))
                .andExpect(jsonPath("$[1].category").value("Other"))
                .andExpect(jsonPath("$[1].spent").value(0.00))
                .andExpect(jsonPath("$[1].remaining").value(5000.00))
                .andExpect(jsonPath("$[1].percentageUsed").value(0.00))
                .andExpect(jsonPath("$[1].overBudget").value(false))
                .andExpect(jsonPath("$[2].category").value("Transport"))
                .andExpect(jsonPath("$[2].spent").value(3750.00))
                .andExpect(jsonPath("$[2].remaining").value(-750.00))
                .andExpect(jsonPath("$[2].percentageUsed").value(125.00))
                .andExpect(jsonPath("$[2].overBudget").value(true));

        // Filter by year=2026 only -> 4 budgets
        mockMvc.perform(get("/api/v1/budgets")
                        .param("year", "2026")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)));

        // Filter by month=1, year=2027 -> future budget with 0 spent
        mockMvc.perform(get("/api/v1/budgets")
                        .param("month", "1")
                        .param("year", "2027")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].category").value("Bills & Utilities"))
                .andExpect(jsonPath("$[0].spent").value(0.00));

        // Invalid filter month rejected
        mockMvc.perform(get("/api/v1/budgets")
                        .param("month", "0")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void budgetSpending_recalculatesAutomaticallyWhenTransactionsAreEditedOrDeleted() throws Exception {
        String token = registerAndGetToken("Dave", "dave.budget@example.com");

        long budgetId = createBudget(token, "Shopping", "3000.00", 12, 2026);
        long txId = createTx(token, "Headphones", "1000.00", TransactionType.EXPENSE, "Shopping", LocalDate.of(2026, 12, 8));

        // Initial: 1000 / 3000 = 33.33%
        mockMvc.perform(get("/api/v1/budgets/{id}", budgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spent").value(1000.00))
                .andExpect(jsonPath("$.remaining").value(2000.00))
                .andExpect(jsonPath("$.percentageUsed").value(33.33))
                .andExpect(jsonPath("$.overBudget").value(false));

        // Edit transaction amount to 3500 -> triggers over-budget
        TransactionRequest editAmount = new TransactionRequest(
                "Headphones Pro",
                new BigDecimal("3500.00"),
                TransactionType.EXPENSE,
                "Shopping",
                LocalDate.of(2026, 12, 8),
                null
        );
        mockMvc.perform(put("/api/v1/transactions/{id}", txId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(editAmount)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/budgets/{id}", budgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spent").value(3500.00))
                .andExpect(jsonPath("$.remaining").value(-500.00))
                .andExpect(jsonPath("$.overBudget").value(true));

        // Delete transaction -> spent returns to 0.00
        mockMvc.perform(delete("/api/v1/transactions/{id}", txId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/budgets/{id}", budgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.spent").value(0.00))
                .andExpect(jsonPath("$.remaining").value(3000.00))
                .andExpect(jsonPath("$.percentageUsed").value(0.00))
                .andExpect(jsonPath("$.overBudget").value(false));
    }

    @Test
    void updateDeleteAndUserIsolation_enforceOwnershipAndPreventCrossUserAccess() throws Exception {
        String aliceToken = registerAndGetToken("Alice", "alice.iso.budget@example.com");
        String bobToken = registerAndGetToken("Bob", "bob.iso.budget@example.com");

        long aliceBudgetId = createBudget(aliceToken, "Bills", "6000.00", 12, 2026);
        createBudget(aliceToken, "Health", "4000.00", 12, 2026);

        // Bob's expenses must NOT affect Alice's budget
        createTx(bobToken, "Bob Power Bill", "5000.00", TransactionType.EXPENSE, "Bills", LocalDate.of(2026, 12, 4));
        createTx(aliceToken, "Alice Power Bill", "1500.00", TransactionType.EXPENSE, "Bills", LocalDate.of(2026, 12, 4));

        // Bob cannot view, update, or delete Alice's budget
        mockMvc.perform(get("/api/v1/budgets/{id}", aliceBudgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        BudgetRequest updateReq = new BudgetRequest("Bills", new BigDecimal("5000.00"), 12, 2026);
        mockMvc.perform(put("/api/v1/budgets/{id}", aliceBudgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/budgets/{id}", aliceBudgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        // Bob's list stays empty
        mockMvc.perform(get("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        // Alice updating Bills to Health (already exists for 12/2026) -> 409 Conflict
        BudgetRequest conflictUpdate = new BudgetRequest("Health", new BigDecimal("5000.00"), 12, 2026);
        mockMvc.perform(put("/api/v1/budgets/{id}", aliceBudgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(conflictUpdate)))
                .andExpect(status().isConflict());

        // Alice updates Bills limit to 5000.00 -> reflects only Alice's 1500.00 spent
        mockMvc.perform(put("/api/v1/budgets/{id}", aliceBudgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyLimit").value(5000.00))
                .andExpect(jsonPath("$.spent").value(1500.00))
                .andExpect(jsonPath("$.remaining").value(3500.00))
                .andExpect(jsonPath("$.percentageUsed").value(30.00));

        // Alice deletes her budget
        mockMvc.perform(delete("/api/v1/budgets/{id}", aliceBudgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/budgets/{id}", aliceBudgetId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void budgetEndpoints_requireAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/budgets")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/budgets")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(put("/api/v1/budgets/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/v1/budgets/1")).andExpect(status().isUnauthorized());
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

    private long createBudget(String token, String category, String limit, Integer month, Integer year) throws Exception {
        BudgetRequest request = new BudgetRequest(category, new BigDecimal(limit), month, year);
        MvcResult result = mockMvc.perform(post("/api/v1/budgets")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("id").asLong();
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
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }
}
