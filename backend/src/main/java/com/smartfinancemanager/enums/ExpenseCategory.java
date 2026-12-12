package com.smartfinancemanager.enums;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

public enum ExpenseCategory {
    FOOD_AND_DINING("Food & Dining"),
    TRANSPORT("Transport"),
    SHOPPING("Shopping"),
    EDUCATION("Education"),
    BILLS_AND_UTILITIES("Bills & Utilities"),
    ENTERTAINMENT("Entertainment"),
    HEALTH("Health"),
    OTHER("Other");

    private static final Map<String, ExpenseCategory> ALIASES = Map.ofEntries(
            Map.entry("food", FOOD_AND_DINING),
            Map.entry("food & dining", FOOD_AND_DINING),
            Map.entry("food and dining", FOOD_AND_DINING),
            Map.entry("transport", TRANSPORT),
            Map.entry("shopping", SHOPPING),
            Map.entry("education", EDUCATION),
            Map.entry("bills", BILLS_AND_UTILITIES),
            Map.entry("bills & utilities", BILLS_AND_UTILITIES),
            Map.entry("bills and utilities", BILLS_AND_UTILITIES),
            Map.entry("entertainment", ENTERTAINMENT),
            Map.entry("health", HEALTH),
            Map.entry("other", OTHER)
    );

    private static final Map<String, String> INCOME_CATEGORIES = Map.of(
            "salary", "Salary",
            "freelance", "Freelance",
            "bonus", "Bonus",
            "investments", "Investments",
            "investment", "Investments",
            "gift", "Gift",
            "other", "Other"
    );

    private final String displayName;

    ExpenseCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    /**
     * Resolves an expense category string (including frontend aliases like "Food" and "Bills")
     * to its canonical backend display name.
     */
    public static String normalizeExpenseCategory(String rawCategory) {
        if (rawCategory == null || rawCategory.isBlank()) {
            return OTHER.getDisplayName();
        }
        String key = rawCategory.trim().toLowerCase();
        ExpenseCategory matched = ALIASES.get(key);
        if (matched != null) {
            return matched.getDisplayName();
        }
        return Arrays.stream(values())
                .filter(c -> c.name().equalsIgnoreCase(key))
                .findFirst()
                .map(ExpenseCategory::getDisplayName)
                .orElse(OTHER.getDisplayName());
    }

    /**
     * Normalizes category based on transaction type.
     * Preserves income categories such as Salary and Freelance separately from expense aliases.
     */
    public static String normalizeForTransaction(String rawCategory, TransactionType type) {
        if (type == TransactionType.INCOME) {
            if (rawCategory == null || rawCategory.isBlank()) {
                return "Other";
            }
            String trimmed = rawCategory.trim();
            return INCOME_CATEGORIES.getOrDefault(trimmed.toLowerCase(), trimmed);
        }
        return normalizeExpenseCategory(rawCategory);
    }

    /**
     * Normalizes a category filter parameter without collapsing income categories.
     */
    public static String normalizeFilterCategory(String rawCategory) {
        if (rawCategory == null || rawCategory.isBlank()) {
            return null;
        }
        String trimmed = rawCategory.trim();
        String lower = trimmed.toLowerCase();
        ExpenseCategory expenseMatch = ALIASES.get(lower);
        if (expenseMatch != null) {
            return expenseMatch.getDisplayName();
        }
        return INCOME_CATEGORIES.getOrDefault(lower, trimmed);
    }

    private static final String DEFAULT_COLOR = "#8b7cf6";

    private static final Map<String, String> CATEGORY_COLORS = Map.of(
            "Food & Dining", "#8b7cf6",
            "Transport", "#42b8a5",
            "Shopping", "#f2a65a",
            "Bills & Utilities", "#5d91e8",
            "Education", "#6366f1",
            "Entertainment", "#ec4899",
            "Health", "#10b981",
            "Other", "#64748b"
    );

    public static String colorFor(String category) {
        if (category == null || category.isBlank()) {
            return DEFAULT_COLOR;
        }
        return CATEGORY_COLORS.getOrDefault(normalizeExpenseCategory(category), DEFAULT_COLOR);
    }

    public static List<String> expenseCategoryNames() {
        return Arrays.stream(values())
                .map(ExpenseCategory::getDisplayName)
                .toList();
    }

    public static List<String> incomeCategoryNames() {
        return List.of("Salary", "Freelance", "Bonus", "Investments", "Gift", "Other");
    }
}
