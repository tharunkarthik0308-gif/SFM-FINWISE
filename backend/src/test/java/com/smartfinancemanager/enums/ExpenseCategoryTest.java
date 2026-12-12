package com.smartfinancemanager.enums;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ExpenseCategoryTest {

    @Test
    void mapsFrontendAliasesToCanonicalCategories() {
        assertEquals("Food & Dining", ExpenseCategory.normalizeExpenseCategory("Food"));
        assertEquals("Bills & Utilities", ExpenseCategory.normalizeExpenseCategory("Bills"));
        assertEquals("Food & Dining", ExpenseCategory.normalizeExpenseCategory("food & dining"));
        assertEquals("Transport", ExpenseCategory.normalizeExpenseCategory("Transport"));
        assertEquals("Education", ExpenseCategory.normalizeExpenseCategory("Education"));
        assertEquals("Other", ExpenseCategory.normalizeExpenseCategory("UnknownCategory"));
        assertEquals("Other", ExpenseCategory.normalizeExpenseCategory(null));
    }
}
