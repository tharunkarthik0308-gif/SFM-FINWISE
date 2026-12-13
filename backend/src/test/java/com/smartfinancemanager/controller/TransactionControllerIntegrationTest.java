package com.smartfinancemanager.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartfinancemanager.dto.CategorizeRequest;
import com.smartfinancemanager.dto.RegisterRequest;
import com.smartfinancemanager.dto.TransactionRequest;
import com.smartfinancemanager.enums.TransactionType;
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
import org.springframework.test.context.ActiveProfiles;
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
@ActiveProfiles("test")
class TransactionControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private RevokedTokenRepository revokedTokenRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private IntegrationTestCleaner integrationTestCleaner;

    @BeforeEach
    void setUp() {
        integrationTestCleaner.cleanAllTestTables();
    }

    @AfterEach
    void tearDown() {
        integrationTestCleaner.cleanAllTestTables();
    }

    @Test
    void createTransaction_persistsExpenseAndNormalizesAliasCategory() throws Exception {
        String token = registerAndGetToken("Alice", "alice.tx@example.com");

        TransactionRequest request = new TransactionRequest(
                "Grocery Shopping",
                new BigDecimal("2850.50"),
                TransactionType.EXPENSE,
                "Food",
                LocalDate.of(2026, 12, 3),
                "  Weekly groceries  "
        );

        MvcResult result = mockMvc.perform(post("/api/v1/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Grocery Shopping"))
                .andExpect(jsonPath("$.amount").value(2850.50))
                .andExpect(jsonPath("$.type").value("EXPENSE"))
                .andExpect(jsonPath("$.category").value("Food & Dining"))
                .andExpect(jsonPath("$.transactionDate").value("2026-12-03"))
                .andExpect(jsonPath("$.description").value("Weekly groceries"))
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.updatedAt").isNotEmpty())
                .andReturn();

        long id = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
        assertThat(transactionRepository.findById(id)).isPresent();
    }

    @Test
    void createTransaction_autoCategorizesExpenseWhenCategoryOmittedAndPreservesIncomeCategory() throws Exception {
        String token = registerAndGetToken("Bob", "bob.tx@example.com");

        TransactionRequest expenseWithoutCategory = new TransactionRequest(
                "Uber Airport Ride",
                new BigDecimal("640.00"),
                TransactionType.EXPENSE,
                null,
                LocalDate.of(2026, 12, 5),
                "Flight commute"
        );

        mockMvc.perform(post("/api/v1/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(expenseWithoutCategory)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.category").value("Transport"));

        TransactionRequest income = new TransactionRequest(
                "Monthly Salary",
                new BigDecimal("65000.00"),
                TransactionType.INCOME,
                "salary",
                LocalDate.of(2026, 12, 1),
                null
        );

        mockMvc.perform(post("/api/v1/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(income)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.category").value("Salary"))
                .andExpect(jsonPath("$.description").doesNotExist());
    }

    @Test
    void createTransaction_rejectsInvalidPayload() throws Exception {
        String token = registerAndGetToken("Cara", "cara.tx@example.com");

        TransactionRequest invalid = new TransactionRequest(
                " ",
                new BigDecimal("0.00"),
                null,
                null,
                null,
                null
        );

        mockMvc.perform(post("/api/v1/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.title").exists())
                .andExpect(jsonPath("$.validationErrors.amount").exists())
                .andExpect(jsonPath("$.validationErrors.type").exists())
                .andExpect(jsonPath("$.validationErrors.transactionDate").exists());
    }

    @Test
    void getTransactions_supportsFilteringPaginationSortingAndSummary() throws Exception {
        String token = registerAndGetToken("Dave", "dave.tx@example.com");

        createTx(token, "Monthly Salary", "65000.00", TransactionType.INCOME, "Salary", LocalDate.of(2026, 12, 1), "December pay");
        createTx(token, "Electricity Bill", "1450.00", TransactionType.EXPENSE, "Bills", LocalDate.of(2026, 12, 4), "Home power");
        createTx(token, "Coffee & Lunch", "620.00", TransactionType.EXPENSE, "Food", LocalDate.of(2026, 12, 7), "Cafe meeting");
        createTx(token, "Freelance Project", "12000.00", TransactionType.INCOME, "Freelance", LocalDate.of(2026, 12, 10), "API work");

        // Filter by type & sort ascending by amount
        mockMvc.perform(get("/api/v1/transactions")
                        .param("type", "EXPENSE")
                        .param("sortBy", "amount")
                        .param("sortDir", "asc")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.content[0].title").value("Coffee & Lunch"))
                .andExpect(jsonPath("$.content[1].title").value("Electricity Bill"));

        // Filter by category alias & date range
        mockMvc.perform(get("/api/v1/transactions")
                        .param("category", "Bills")
                        .param("startDate", "2026-12-01")
                        .param("endDate", "2026-12-05")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].category").value("Bills & Utilities"));

        // Search across description
        mockMvc.perform(get("/api/v1/transactions")
                        .param("search", "cafe")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].title").value("Coffee & Lunch"));

        // Pagination
        mockMvc.perform(get("/api/v1/transactions")
                        .param("page", "0")
                        .param("size", "2")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(4))
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.first").value(true))
                .andExpect(jsonPath("$.last").value(false))
                .andExpect(jsonPath("$.content", hasSize(2)));

        // Summary endpoint (all transactions)
        mockMvc.perform(get("/api/v1/transactions/summary")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTransactions").value(4))
                .andExpect(jsonPath("$.totalIncome").value(77000.00))
                .andExpect(jsonPath("$.totalExpenses").value(2070.00))
                .andExpect(jsonPath("$.netBalance").value(74930.00));

        // Summary endpoint with date filter
        mockMvc.perform(get("/api/v1/transactions/summary")
                        .param("startDate", "2026-12-04")
                        .param("endDate", "2026-12-07")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTransactions").value(2))
                .andExpect(jsonPath("$.totalIncome").value(0.00))
                .andExpect(jsonPath("$.totalExpenses").value(2070.00))
                .andExpect(jsonPath("$.netBalance").value(-2070.00));
    }

    @Test
    void getTransactions_rejectsInvalidQueryParameters() throws Exception {
        String token = registerAndGetToken("Eve", "eve.tx@example.com");

        mockMvc.perform(get("/api/v1/transactions")
                        .param("startDate", "2026-12-10")
                        .param("endDate", "2026-12-01")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("startDate cannot be after endDate"));

        mockMvc.perform(get("/api/v1/transactions")
                        .param("sortBy", "unknownField")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/v1/transactions")
                        .param("sortDir", "sideways")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getUpdateDeleteTransaction_andUserIsolation() throws Exception {
        String aliceToken = registerAndGetToken("Alice", "alice.owner@example.com");
        String bobToken = registerAndGetToken("Bob", "bob.other@example.com");

        long aliceTxId = createTx(
                aliceToken,
                "Pharmacy Bill",
                "950.00",
                TransactionType.EXPENSE,
                "Health",
                LocalDate.of(2026, 12, 9),
                "Initial note"
        );

        // Owner can fetch by ID
        mockMvc.perform(get("/api/v1/transactions/{id}", aliceTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(aliceTxId))
                .andExpect(jsonPath("$.title").value("Pharmacy Bill"));

        // Another user cannot view, update, or delete Alice's transaction
        mockMvc.perform(get("/api/v1/transactions/{id}", aliceTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        TransactionRequest updateReq = new TransactionRequest(
                "Updated Medical Checkup",
                new BigDecimal("1250.00"),
                TransactionType.EXPENSE,
                null,
                LocalDate.of(2026, 12, 10),
                null
        );

        mockMvc.perform(put("/api/v1/transactions/{id}", aliceTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/transactions/{id}", aliceTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        // Owner updates transaction (clears description & auto-categorizes as Health)
        mockMvc.perform(put("/api/v1/transactions/{id}", aliceTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated Medical Checkup"))
                .andExpect(jsonPath("$.amount").value(1250.00))
                .andExpect(jsonPath("$.category").value("Health"))
                .andExpect(jsonPath("$.description").doesNotExist());

        // Bob's list & summary remain isolated
        mockMvc.perform(get("/api/v1/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        // Owner deletes transaction
        mockMvc.perform(delete("/api/v1/transactions/{id}", aliceTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/transactions/{id}", aliceTxId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + aliceToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void categorizeAndCategoriesEndpoints_workForAuthenticatedUsers() throws Exception {
        String token = registerAndGetToken("Grace", "grace.tx@example.com");

        mockMvc.perform(post("/api/v1/transactions/categorize")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CategorizeRequest("Electricity bill", "Monthly power"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.suggestedCategory").value("Bills & Utilities"))
                .andExpect(jsonPath("$.confidenceLevel").value("HIGH"))
                .andExpect(jsonPath("$.requiresConfirmation").value(false));

        mockMvc.perform(get("/api/v1/transactions/categories")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.expenseCategories").isArray())
                .andExpect(jsonPath("$.incomeCategories").isArray());
    }

    @Test
    void transactionEndpoints_requireAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/transactions")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/transactions/summary")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/transactions/categories")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/transactions/categorize")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/transactions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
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
            LocalDate date,
            String description
    ) throws Exception {
        TransactionRequest request = new TransactionRequest(
                title,
                new BigDecimal(amount),
                type,
                category,
                date,
                description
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
