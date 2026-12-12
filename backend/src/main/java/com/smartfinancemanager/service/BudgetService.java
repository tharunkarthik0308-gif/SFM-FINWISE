package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.BudgetRequest;
import com.smartfinancemanager.dto.BudgetResponse;
import com.smartfinancemanager.entity.Budget;
import com.smartfinancemanager.entity.User;
import com.smartfinancemanager.enums.ExpenseCategory;
import com.smartfinancemanager.exception.BadRequestException;
import com.smartfinancemanager.exception.ConflictException;
import com.smartfinancemanager.exception.ResourceNotFoundException;
import com.smartfinancemanager.exception.UnauthorizedException;
import com.smartfinancemanager.repository.BudgetRepository;
import com.smartfinancemanager.repository.TransactionRepository;
import com.smartfinancemanager.repository.UserRepository;
import com.smartfinancemanager.security.SecurityUtils;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class BudgetService {

    private record PeriodCategoryKey(String categoryLower, int year, int month) {
    }

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public BudgetService(
            BudgetRepository budgetRepository,
            TransactionRepository transactionRepository,
            UserRepository userRepository
    ) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BudgetResponse createBudget(BudgetRequest request) {
        validateMonthlyLimit(request.monthlyLimit());
        Long userId = SecurityUtils.requireCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("Authenticated user not found"));

        String category = normalizeBudgetCategory(request.category());
        LocalDate now = LocalDate.now();
        int month = request.month() != null ? request.month() : now.getMonthValue();
        int year = request.year() != null ? request.year() : now.getYear();
        validatePeriod(month, year);

        if (budgetRepository.existsByUserIdAndCategoryIgnoreCaseAndMonthAndYear(userId, category, month, year)) {
            throw duplicateBudgetException(category, month, year);
        }

        Budget budget = new Budget(user, category, request.monthlyLimit(), month, year);
        Budget saved;
        try {
            saved = budgetRepository.saveAndFlush(budget);
        } catch (DataIntegrityViolationException ex) {
            throw duplicateBudgetException(category, month, year);
        }

        BigDecimal spent = calculateSpent(userId, category, month, year);
        return BudgetResponse.from(saved, spent);
    }

    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgets(Integer month, Integer year) {
        validateOptionalPeriod(month, year);
        Long userId = SecurityUtils.requireCurrentUserId();

        List<Budget> budgets = budgetRepository.findByUserIdAndOptionalPeriod(userId, month, year);
        if (budgets.isEmpty()) {
            return List.of();
        }

        Map<PeriodCategoryKey, BigDecimal> spendingLookup = buildSpendingLookup(userId, year, month);
        return budgets.stream()
                .map(budget -> {
                    PeriodCategoryKey key = new PeriodCategoryKey(
                            budget.getCategory().toLowerCase(Locale.ROOT),
                            budget.getYear(),
                            budget.getMonth()
                    );
                    return BudgetResponse.from(budget, spendingLookup.getOrDefault(key, BigDecimal.ZERO));
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public BudgetResponse getBudgetById(Long id) {
        Long userId = SecurityUtils.requireCurrentUserId();
        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
        BigDecimal spent = calculateSpent(userId, budget.getCategory(), budget.getMonth(), budget.getYear());
        return BudgetResponse.from(budget, spent);
    }

    @Transactional
    public BudgetResponse updateBudget(Long id, BudgetRequest request) {
        validateMonthlyLimit(request.monthlyLimit());
        Long userId = SecurityUtils.requireCurrentUserId();
        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));

        String category = normalizeBudgetCategory(request.category());
        int month = request.month() != null ? request.month() : budget.getMonth();
        int year = request.year() != null ? request.year() : budget.getYear();
        validatePeriod(month, year);

        if (budgetRepository.existsByUserIdAndCategoryIgnoreCaseAndMonthAndYearAndIdNot(
                userId, category, month, year, id)) {
            throw duplicateBudgetException(category, month, year);
        }

        budget.setCategory(category);
        budget.setMonthlyLimit(request.monthlyLimit());
        budget.setMonth(month);
        budget.setYear(year);

        Budget updated;
        try {
            updated = budgetRepository.saveAndFlush(budget);
        } catch (DataIntegrityViolationException ex) {
            throw duplicateBudgetException(category, month, year);
        }

        BigDecimal spent = calculateSpent(userId, updated.getCategory(), updated.getMonth(), updated.getYear());
        return BudgetResponse.from(updated, spent);
    }

    @Transactional
    public void deleteBudget(Long id) {
        Long userId = SecurityUtils.requireCurrentUserId();
        Budget budget = budgetRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
        budgetRepository.delete(budget);
    }

    private BigDecimal calculateSpent(Long userId, String category, int month, int year) {
        YearMonth ym = YearMonth.of(year, month);
        BigDecimal spent = transactionRepository.sumExpenseAmountForUserCategoryAndDateRange(
                userId,
                category,
                ym.atDay(1),
                ym.atEndOfMonth()
        );
        return spent != null ? spent : BigDecimal.ZERO;
    }

    private Map<PeriodCategoryKey, BigDecimal> buildSpendingLookup(Long userId, Integer year, Integer month) {
        List<Object[]> rows = transactionRepository.sumExpenseSpendingByUser(userId, year, month);
        Map<PeriodCategoryKey, BigDecimal> lookup = new HashMap<>();
        for (Object[] row : rows) {
            String categoryLower = (String) row[0];
            int rowYear = ((Number) row[1]).intValue();
            int rowMonth = ((Number) row[2]).intValue();
            BigDecimal total = row[3] != null ? (BigDecimal) row[3] : BigDecimal.ZERO;
            lookup.put(new PeriodCategoryKey(categoryLower, rowYear, rowMonth), total);
        }
        return lookup;
    }

    private void validateMonthlyLimit(BigDecimal monthlyLimit) {
        if (monthlyLimit == null || monthlyLimit.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Monthly limit must be greater than zero");
        }
    }

    private void validateOptionalPeriod(Integer month, Integer year) {
        if (month != null && (month < 1 || month > 12)) {
            throw new BadRequestException("Month must be between 1 and 12");
        }
        if (year != null && (year < 1900 || year > 2100)) {
            throw new BadRequestException("Year must be between 1900 and 2100");
        }
    }

    private void validatePeriod(int month, int year) {
        if (month < 1 || month > 12) {
            throw new BadRequestException("Month must be between 1 and 12");
        }
        if (year < 1900 || year > 2100) {
            throw new BadRequestException("Year must be between 1900 and 2100");
        }
    }

    private String normalizeBudgetCategory(String rawCategory) {
        if (rawCategory == null || rawCategory.isBlank()) {
            throw new BadRequestException("Category is required");
        }
        return ExpenseCategory.normalizeExpenseCategory(rawCategory);
    }

    private ConflictException duplicateBudgetException(String category, int month, int year) {
        return new ConflictException("A budget for " + category + " already exists for " + month + "/" + year);
    }
}
