package com.smartfinancemanager.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartfinancemanager.dto.GoalContributionRequest;
import com.smartfinancemanager.dto.RegisterRequest;
import com.smartfinancemanager.dto.SavingsGoalRequest;
import com.smartfinancemanager.entity.SavingsGoal;
import com.smartfinancemanager.enums.GoalStatus;
import com.smartfinancemanager.repository.BudgetRepository;
import com.smartfinancemanager.repository.GoalContributionRepository;
import com.smartfinancemanager.repository.RevokedTokenRepository;
import com.smartfinancemanager.repository.SavingsGoalRepository;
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
class SavingsGoalControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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
        goalContributionRepository.deleteAll();
        savingsGoalRepository.deleteAll();
        budgetRepository.deleteAll();
        transactionRepository.deleteAll();
        revokedTokenRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void createRetrieveMultipleGoals_persistsInPostgresWithFrontendCompatibleFields() throws Exception {
        String token = registerAndGetToken("Alice", "alice.goals@example.com");

        SavingsGoalRequest first = new SavingsGoalRequest(
                "Emergency fund",
                new BigDecimal("100000.00"),
                LocalDate.of(2027, 6, 30),
                null
        );

        MvcResult result = mockMvc.perform(post("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(first)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.goalName").value("Emergency fund"))
                .andExpect(jsonPath("$.targetAmount").value(100000.00))
                .andExpect(jsonPath("$.savedAmount").value(0.00))
                .andExpect(jsonPath("$.remainingAmount").value(100000.00))
                .andExpect(jsonPath("$.progressPercentage").value(0.00))
                .andExpect(jsonPath("$.targetDate").value("2027-06-30"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andReturn();

        long firstId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
        SavingsGoal persisted = savingsGoalRepository.findById(firstId).orElseThrow();
        assertThat(persisted.getGoalName()).isEqualTo("Emergency fund");
        assertThat(persisted.getSavedAmount()).isEqualByComparingTo("0.00");
        assertThat(persisted.getStatus()).isEqualTo(GoalStatus.ACTIVE);

        // Second goal for same user
        createGoal(token, "New laptop", "85000.00", LocalDate.of(2027, 3, 15));

        mockMvc.perform(get("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/api/v1/goals/{id}", firstId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.goalName").value("Emergency fund"));
    }

    @Test
    void contributionsLifecycle_updatesSavedAmountProgressStatusAndMaintainsConsistency() throws Exception {
        String token = registerAndGetToken("Bob", "bob.goals@example.com");

        long goalId = createGoal(token, "Vacation", "50000.00", LocalDate.of(2027, 8, 1));

        // 1. Add first contribution (18,500 -> 37.00%)
        long c1 = addContribution(token, goalId, "18500.00", LocalDate.of(2026, 12, 1), "Year-end bonus");

        mockMvc.perform(get("/api/v1/goals/{id}", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savedAmount").value(18500.00))
                .andExpect(jsonPath("$.remainingAmount").value(31500.00))
                .andExpect(jsonPath("$.progressPercentage").value(37.00))
                .andExpect(jsonPath("$.status").value("ACTIVE"));

        // 2. Add second contribution exceeding target (35,000 -> total 53,500 -> COMPLETED, 100%, remaining 0)
        long c2 = addContribution(token, goalId, "35000.00", LocalDate.of(2026, 12, 10), "Freelance payout");

        mockMvc.perform(get("/api/v1/goals/{id}", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savedAmount").value(53500.00))
                .andExpect(jsonPath("$.remainingAmount").value(0.00))
                .andExpect(jsonPath("$.progressPercentage").value(100.00))
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // 3. Contribution history ordered by date descending
        mockMvc.perform(get("/api/v1/goals/{id}/contributions", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id").value(c2))
                .andExpect(jsonPath("$[0].amount").value(35000.00))
                .andExpect(jsonPath("$[1].id").value(c1))
                .andExpect(jsonPath("$[1].amount").value(18500.00));

        // 4. Update second contribution down to 11,500 -> total 30,000 -> status reverts to ACTIVE (60.00%)
        GoalContributionRequest editC2 = new GoalContributionRequest(
                new BigDecimal("11500.00"),
                LocalDate.of(2026, 12, 11),
                "Adjusted payout"
        );
        mockMvc.perform(put("/api/v1/goals/{id}/contributions/{cid}", goalId, c2)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(editC2)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.amount").value(11500.00))
                .andExpect(jsonPath("$.goalSavedAmount").value(30000.00))
                .andExpect(jsonPath("$.goalRemainingAmount").value(20000.00))
                .andExpect(jsonPath("$.goalProgressPercentage").value(60.00))
                .andExpect(jsonPath("$.goalStatus").value("ACTIVE"));

        // 5. Delete first contribution (18,500) -> total 11,500 -> 23.00% ACTIVE
        mockMvc.perform(delete("/api/v1/goals/{id}/contributions/{cid}", goalId, c1)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/goals/{id}", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savedAmount").value(11500.00))
                .andExpect(jsonPath("$.remainingAmount").value(38500.00))
                .andExpect(jsonPath("$.progressPercentage").value(23.00))
                .andExpect(jsonPath("$.status").value("ACTIVE"));

        // 6. Lowering goal targetAmount to 10,000 -> auto-completes goal
        SavingsGoalRequest lowerTarget = new SavingsGoalRequest(
                "Short Trip",
                new BigDecimal("10000.00"),
                LocalDate.of(2027, 8, 1),
                null
        );
        mockMvc.perform(put("/api/v1/goals/{id}", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(lowerTarget)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.goalName").value("Short Trip"))
                .andExpect(jsonPath("$.savedAmount").value(11500.00))
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // 7. Deleting goal deletes contribution history cleanly too
        mockMvc.perform(delete("/api/v1/goals/{id}", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isNoContent());

        assertThat(savingsGoalRepository.findById(goalId)).isEmpty();
        assertThat(goalContributionRepository.findByGoalIdOrderByContributionDateDescIdDesc(goalId)).isEmpty();
    }

    @Test
    void invalidContributionsAndCancelledGoalRestrictions_areEnforced() throws Exception {
        String token = registerAndGetToken("Cara", "cara.goals@example.com");

        long goalId = createGoal(token, "Car Fund", "200000.00", LocalDate.of(2028, 1, 1));
        long contributionId = addContribution(token, goalId, "10000.00", LocalDate.of(2026, 12, 5), "Deposit");

        // Reject zero and negative contribution amounts
        GoalContributionRequest zeroAmount = new GoalContributionRequest(BigDecimal.ZERO, null, "Invalid");
        mockMvc.perform(post("/api/v1/goals/{id}/contributions", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(zeroAmount)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.amount").exists());

        GoalContributionRequest negativeAmount = new GoalContributionRequest(new BigDecimal("-500.00"), null, "Invalid");
        mockMvc.perform(post("/api/v1/goals/{id}/contributions", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(negativeAmount)))
                .andExpect(status().isBadRequest());

        // Reject invalid COMPLETED status update while savedAmount < targetAmount
        SavingsGoalRequest prematureComplete = new SavingsGoalRequest(
                "Car Fund",
                new BigDecimal("200000.00"),
                LocalDate.of(2028, 1, 1),
                GoalStatus.COMPLETED
        );
        mockMvc.perform(put("/api/v1/goals/{id}", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(prematureComplete)))
                .andExpect(status().isBadRequest());

        // Cancel the goal
        SavingsGoalRequest cancelReq = new SavingsGoalRequest(
                "Car Fund",
                new BigDecimal("200000.00"),
                LocalDate.of(2028, 1, 1),
                GoalStatus.CANCELLED
        );
        mockMvc.perform(put("/api/v1/goals/{id}", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cancelReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"))
                .andExpect(jsonPath("$.savedAmount").value(10000.00));

        // Filter goals by status=CANCELLED
        mockMvc.perform(get("/api/v1/goals")
                        .param("status", "CANCELLED")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        // Adding, editing, or deleting contributions on a CANCELLED goal is rejected
        GoalContributionRequest newContrib = new GoalContributionRequest(new BigDecimal("5000.00"), null, "Blocked");
        mockMvc.perform(post("/api/v1/goals/{id}/contributions", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newContrib)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/v1/goals/{id}/contributions/{cid}", goalId, contributionId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newContrib)))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/v1/goals/{id}/contributions/{cid}", goalId, contributionId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isBadRequest());
    }

    @Test
    void userDataIsolationAndAuth_protectGoalsAndContributions() throws Exception {
        String aliceToken = registerAndGetToken("Alice", "alice.iso.goals@example.com");
        String bobToken = registerAndGetToken("Bob", "bob.iso.goals@example.com");

        long aliceGoalId = createGoal(aliceToken, "Alice Home", "500000.00", LocalDate.of(2029, 1, 1));
        long aliceContribId = addContribution(aliceToken, aliceGoalId, "25000.00", LocalDate.of(2026, 12, 5), "First");

        // Bob cannot read, update, delete, or contribute to Alice's goal
        mockMvc.perform(get("/api/v1/goals/{id}", aliceGoalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/goals/{id}/contributions", aliceGoalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/v1/goals/{id}/contributions", aliceGoalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new GoalContributionRequest(new BigDecimal("1000.00"), null, null))))
                .andExpect(status().isNotFound());

        mockMvc.perform(put("/api/v1/goals/{id}/contributions/{cid}", aliceGoalId, aliceContribId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new GoalContributionRequest(new BigDecimal("1000.00"), null, null))))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/goals/{id}/contributions/{cid}", aliceGoalId, aliceContribId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/goals/{id}", aliceGoalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        // Unauthenticated requests are rejected with 401
        mockMvc.perform(get("/api/v1/goals")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/goals").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/v1/goals/1/contributions").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/goals/1/contributions")).andExpect(status().isUnauthorized());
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

    private long createGoal(String token, String name, String target, LocalDate targetDate) throws Exception {
        SavingsGoalRequest request = new SavingsGoalRequest(name, new BigDecimal(target), targetDate, null);
        MvcResult result = mockMvc.perform(post("/api/v1/goals")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("id").asLong();
    }

    private long addContribution(
            String token,
            long goalId,
            String amount,
            LocalDate date,
            String description
    ) throws Exception {
        GoalContributionRequest request = new GoalContributionRequest(new BigDecimal(amount), date, description);
        MvcResult result = mockMvc.perform(post("/api/v1/goals/{id}/contributions", goalId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("id").asLong();
    }
}
