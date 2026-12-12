package com.smartfinancemanager.dto;

import java.math.BigDecimal;

public record CategorizeResponse(
        String suggestedCategory,
        BigDecimal confidence,
        String confidenceLevel,
        boolean requiresConfirmation,
        String explanation,
        String originalNote
) {
}
