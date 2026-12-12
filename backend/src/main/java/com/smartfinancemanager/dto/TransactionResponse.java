package com.smartfinancemanager.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.smartfinancemanager.entity.Transaction;
import com.smartfinancemanager.enums.TransactionType;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record TransactionResponse(
        Long id,
        String title,
        BigDecimal amount,
        TransactionType type,
        String category,
        LocalDate transactionDate,
        String description,
        Instant createdAt,
        Instant updatedAt
) {
    public static TransactionResponse from(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getTitle(),
                transaction.getAmount(),
                transaction.getType(),
                transaction.getCategory(),
                transaction.getTransactionDate(),
                transaction.getDescription(),
                transaction.getCreatedAt(),
                transaction.getUpdatedAt()
        );
    }
}
