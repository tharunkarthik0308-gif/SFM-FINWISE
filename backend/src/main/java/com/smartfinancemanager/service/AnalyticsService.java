package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.AnalyticsOverviewResponse;
import com.smartfinancemanager.dto.CashFlowAnalyticsResponse;
import com.smartfinancemanager.dto.CategoryAnalyticsResponse;
import com.smartfinancemanager.dto.CategoryBreakdownItem;
import com.smartfinancemanager.dto.MonthlyTrendItem;
import com.smartfinancemanager.dto.TransactionSummaryResponse;
import com.smartfinancemanager.enums.ExpenseCategory;
import com.smartfinancemanager.enums.TransactionType;
import com.smartfinancemanager.exception.BadRequestException;
import com.smartfinancemanager.repository.TransactionRepository;
import com.smartfinancemanager.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AnalyticsService {

    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100.00");

    private record PeriodBounds(LocalDate start, LocalDate end, LocalDate prevStart, LocalDate prevEnd) {
    }

    private record YearMonthKey(int year, int month) {
    }

    private final TransactionService transactionService;
    private final TransactionRepository transactionRepository;

    public AnalyticsService(
            TransactionService transactionService,
            TransactionRepository transactionRepository
    ) {
        this.transactionService = transactionService;
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public AnalyticsOverviewResponse getOverview(
            LocalDate startDate,
            LocalDate endDate,
            Integer month,
            Integer year
    ) {
        PeriodBounds bounds = resolveComparisonPeriods(startDate, endDate, month, year);

        TransactionSummaryResponse current = transactionService.getTransactionSummary(
                null, null, null, bounds.start(), bounds.end()
        );
        TransactionSummaryResponse previous = transactionService.getTransactionSummary(
                null, null, null, bounds.prevStart(), bounds.prevEnd()
        );
        TransactionSummaryResponse allTime = transactionService.getTransactionSummary(
                null, null, null, null, null
        );

        BigDecimal savingsRate = computeSavingsRate(current.totalIncome(), current.netBalance());
        BigDecimal previousSavingsRate = computeSavingsRate(previous.totalIncome(), previous.netBalance());

        List<CategoryBreakdownItem> topCategories = getCategoriesForRange(bounds.start(), bounds.end()).categories();

        return new AnalyticsOverviewResponse(
                bounds.start(),
                bounds.end(),
                bounds.prevStart(),
                bounds.prevEnd(),
                current.totalIncome(),
                current.totalExpenses(),
                current.netBalance(),
                savingsRate,
                current.totalTransactions(),
                previous.totalIncome(),
                previous.totalExpenses(),
                previous.netBalance(),
                previousSavingsRate,
                calculateChangePercentage(current.totalIncome(), previous.totalIncome()),
                calculateChangePercentage(current.totalExpenses(), previous.totalExpenses()),
                calculateChangePercentage(current.netBalance(), previous.netBalance()),
                allTime.totalIncome(),
                allTime.totalExpenses(),
                allTime.netBalance(),
                topCategories
        );
    }

    @Transactional(readOnly = true)
    public List<MonthlyTrendItem> getMonthlyTrends(
            Integer year,
            int months,
            LocalDate startDate,
            LocalDate endDate
    ) {
        if (months < 1 || months > 24) {
            throw new BadRequestException("months must be between 1 and 24");
        }
        validateMonthAndYear(null, year);
        validateDateRange(startDate, endDate);

        Long userId = SecurityUtils.requireCurrentUserId();
        LocalDate rangeStart;
        LocalDate rangeEnd;

        if (startDate != null || endDate != null) {
            rangeEnd = endDate != null ? endDate : LocalDate.now();
            rangeStart = startDate != null
                    ? startDate
                    : rangeEnd.minusMonths(months - 1L).withDayOfMonth(1);
            validateDateRange(rangeStart, rangeEnd);
        } else if (year != null) {
            rangeStart = LocalDate.of(year, 1, 1);
            rangeEnd = LocalDate.of(year, 12, 31);
        } else {
            YearMonth currentYm = YearMonth.now();
            rangeStart = currentYm.minusMonths(months - 1L).atDay(1);
            rangeEnd = currentYm.atEndOfMonth();
        }

        List<Object[]> rows = transactionRepository.sumMonthlyByTypeForUserAndDateRange(
                userId, rangeStart, rangeEnd
        );

        Map<YearMonthKey, BigDecimal> incomeMap = new HashMap<>();
        Map<YearMonthKey, BigDecimal> expenseMap = new HashMap<>();
        for (Object[] row : rows) {
            int rowYear = ((Number) row[0]).intValue();
            int rowMonth = ((Number) row[1]).intValue();
            TransactionType txType = (TransactionType) row[2];
            BigDecimal sum = row[3] != null ? scale((BigDecimal) row[3]) : zero();
            YearMonthKey key = new YearMonthKey(rowYear, rowMonth);
            if (txType == TransactionType.INCOME) {
                incomeMap.put(key, sum);
            } else if (txType == TransactionType.EXPENSE) {
                expenseMap.put(key, sum);
            }
        }

        List<MonthlyTrendItem> trends = new ArrayList<>();
        YearMonth cursor = YearMonth.from(rangeStart);
        YearMonth endYm = YearMonth.from(rangeEnd);
        while (!cursor.isAfter(endYm)) {
            YearMonthKey key = new YearMonthKey(cursor.getYear(), cursor.getMonthValue());
            BigDecimal income = incomeMap.getOrDefault(key, zero());
            BigDecimal expenses = expenseMap.getOrDefault(key, zero());
            BigDecimal netSavings = scale(income.subtract(expenses));
            BigDecimal savingsRate = computeSavingsRate(income, netSavings);
            String label = cursor.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);

            trends.add(new MonthlyTrendItem(
                    cursor.getYear(),
                    cursor.getMonthValue(),
                    label,
                    cursor.toString(),
                    income,
                    expenses,
                    netSavings,
                    savingsRate
            ));
            cursor = cursor.plusMonths(1);
        }

        return trends;
    }

    @Transactional(readOnly = true)
    public CategoryAnalyticsResponse getCategories(
            LocalDate startDate,
            LocalDate endDate,
            Integer month,
            Integer year
    ) {
        validateDateRange(startDate, endDate);
        validateMonthAndYear(month, year);

        if (startDate == null && endDate == null && month == null && year == null) {
            Long userId = SecurityUtils.requireCurrentUserId();
            List<Object[]> rows = transactionRepository.sumExpenseCategoriesForUser(userId);
            return buildCategoryResponse(null, null, rows);
        }

        PeriodBounds bounds = resolveComparisonPeriods(startDate, endDate, month, year);
        return getCategoriesForRange(bounds.start(), bounds.end());
    }

    @Transactional(readOnly = true)
    public CashFlowAnalyticsResponse getCashFlow(
            LocalDate startDate,
            LocalDate endDate,
            Integer month,
            Integer year,
            int months
    ) {
        PeriodBounds bounds = resolveComparisonPeriods(startDate, endDate, month, year);
        TransactionSummaryResponse current = transactionService.getTransactionSummary(
                null, null, null, bounds.start(), bounds.end()
        );
        TransactionSummaryResponse previous = transactionService.getTransactionSummary(
                null, null, null, bounds.prevStart(), bounds.prevEnd()
        );

        Integer trendYear = year != null ? year : (month != null ? bounds.start().getYear() : null);
        List<MonthlyTrendItem> monthlyTrends = (startDate != null || endDate != null)
                ? getMonthlyTrends(null, months, bounds.start(), bounds.end())
                : getMonthlyTrends(trendYear, months, null, null);

        return new CashFlowAnalyticsResponse(
                bounds.start(),
                bounds.end(),
                bounds.prevStart(),
                bounds.prevEnd(),
                current.totalIncome(),
                current.totalExpenses(),
                current.netBalance(),
                computeSavingsRate(current.totalIncome(), current.netBalance()),
                previous.totalIncome(),
                previous.totalExpenses(),
                previous.netBalance(),
                monthlyTrends
        );
    }

    private CategoryAnalyticsResponse getCategoriesForRange(LocalDate start, LocalDate end) {
        Long userId = SecurityUtils.requireCurrentUserId();
        List<Object[]> rows = transactionRepository.sumExpenseCategoriesForUserAndDateRange(userId, start, end);
        return buildCategoryResponse(start, end, rows);
    }

    private CategoryAnalyticsResponse buildCategoryResponse(
            LocalDate start,
            LocalDate end,
            List<Object[]> rows
    ) {
        BigDecimal totalExpenses = zero();
        for (Object[] row : rows) {
            BigDecimal amount = row[1] != null ? scale((BigDecimal) row[1]) : zero();
            totalExpenses = scale(totalExpenses.add(amount));
        }

        List<CategoryBreakdownItem> items = new ArrayList<>(rows.size());
        for (Object[] row : rows) {
            String category = (String) row[0];
            BigDecimal amount = row[1] != null ? scale((BigDecimal) row[1]) : zero();
            long count = row[2] != null ? ((Number) row[2]).longValue() : 0L;
            BigDecimal percentage = totalExpenses.compareTo(BigDecimal.ZERO) > 0
                    ? amount.multiply(BigDecimal.valueOf(100)).divide(totalExpenses, 2, RoundingMode.HALF_UP)
                    : zero();

            items.add(new CategoryBreakdownItem(
                    category,
                    amount,
                    percentage,
                    count,
                    ExpenseCategory.colorFor(category)
            ));
        }

        return new CategoryAnalyticsResponse(start, end, totalExpenses, items);
    }

    private PeriodBounds resolveComparisonPeriods(
            LocalDate startDate,
            LocalDate endDate,
            Integer month,
            Integer year
    ) {
        validateDateRange(startDate, endDate);
        validateMonthAndYear(month, year);

        if (startDate != null || endDate != null) {
            LocalDate end = endDate != null ? endDate : LocalDate.now();
            LocalDate start = startDate != null ? startDate : end.withDayOfMonth(1);
            validateDateRange(start, end);
            long spanDays = ChronoUnit.DAYS.between(start, end) + 1;
            LocalDate prevEnd = start.minusDays(1);
            LocalDate prevStart = prevEnd.minusDays(spanDays - 1);
            return new PeriodBounds(start, end, prevStart, prevEnd);
        }

        if (month != null) {
            int resolvedYear = year != null ? year : LocalDate.now().getYear();
            YearMonth ym = YearMonth.of(resolvedYear, month);
            YearMonth prev = ym.minusMonths(1);
            return new PeriodBounds(ym.atDay(1), ym.atEndOfMonth(), prev.atDay(1), prev.atEndOfMonth());
        }

        if (year != null) {
            return new PeriodBounds(
                    LocalDate.of(year, 1, 1),
                    LocalDate.of(year, 12, 31),
                    LocalDate.of(year - 1, 1, 1),
                    LocalDate.of(year - 1, 12, 31)
            );
        }

        YearMonth currentYm = YearMonth.now();
        YearMonth previousYm = currentYm.minusMonths(1);
        return new PeriodBounds(
                currentYm.atDay(1),
                currentYm.atEndOfMonth(),
                previousYm.atDay(1),
                previousYm.atEndOfMonth()
        );
    }

    private void validateDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null && startDate.isAfter(endDate)) {
            throw new BadRequestException("startDate cannot be after endDate");
        }
    }

    private void validateMonthAndYear(Integer month, Integer year) {
        if (month != null && (month < 1 || month > 12)) {
            throw new BadRequestException("month must be between 1 and 12");
        }
        if (year != null && (year < 1900 || year > 2100)) {
            throw new BadRequestException("year must be between 1900 and 2100");
        }
    }

    private static BigDecimal computeSavingsRate(BigDecimal income, BigDecimal netSavings) {
        if (income.compareTo(BigDecimal.ZERO) <= 0) {
            return zero();
        }
        return netSavings.multiply(BigDecimal.valueOf(100)).divide(income, 2, RoundingMode.HALF_UP);
    }

    private static BigDecimal calculateChangePercentage(BigDecimal current, BigDecimal previous) {
        if (previous.compareTo(BigDecimal.ZERO) == 0) {
            int cmp = current.compareTo(BigDecimal.ZERO);
            if (cmp == 0) {
                return zero();
            }
            return cmp > 0 ? ONE_HUNDRED : ONE_HUNDRED.negate();
        }
        return current.subtract(previous)
                .multiply(BigDecimal.valueOf(100))
                .divide(previous.abs(), 2, RoundingMode.HALF_UP);
    }

    private static BigDecimal zero() {
        return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
    }

    private static BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }
}
