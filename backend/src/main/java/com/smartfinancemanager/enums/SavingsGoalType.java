package com.smartfinancemanager.enums;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.Locale;

public enum SavingsGoalType {
    FIXED_AMOUNT,
    PERCENTAGE;

    @JsonCreator
    public static SavingsGoalType fromValue(String raw) {
        if (raw == null) {
            return null;
        }
        String normalized = raw.trim().toUpperCase(Locale.ROOT);
        if ("FIXED".equals(normalized) || "FIXED_AMOUNT".equals(normalized)) {
            return FIXED_AMOUNT;
        }
        if ("PERCENTAGE".equals(normalized)) {
            return PERCENTAGE;
        }
        throw new IllegalArgumentException("Invalid SavingsGoalType '" + raw + "'. Allowed values: FIXED, FIXED_AMOUNT, PERCENTAGE");
    }
}
