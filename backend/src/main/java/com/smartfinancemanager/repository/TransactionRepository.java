package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    @Query("""
            SELECT COALESCE(SUM(t.amount), 0)
            FROM Transaction t
            WHERE t.user.id = :userId
              AND t.type = com.smartfinancemanager.enums.TransactionType.EXPENSE
              AND LOWER(t.category) = LOWER(:category)
              AND t.transactionDate >= :startDate
              AND t.transactionDate <= :endDate
            """)
    BigDecimal sumExpenseAmountForUserCategoryAndDateRange(
            @Param("userId") Long userId,
            @Param("category") String category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Query("""
            SELECT LOWER(t.category),
                   YEAR(t.transactionDate),
                   MONTH(t.transactionDate),
                   COALESCE(SUM(t.amount), 0)
            FROM Transaction t
            WHERE t.user.id = :userId
              AND t.type = com.smartfinancemanager.enums.TransactionType.EXPENSE
              AND (:year IS NULL OR YEAR(t.transactionDate) = :year)
              AND (:month IS NULL OR MONTH(t.transactionDate) = :month)
            GROUP BY LOWER(t.category), YEAR(t.transactionDate), MONTH(t.transactionDate)
            """)
    List<Object[]> sumExpenseSpendingByUser(
            @Param("userId") Long userId,
            @Param("year") Integer year,
            @Param("month") Integer month
    );

    @Query("""
            SELECT t.type, COALESCE(SUM(t.amount), 0)
            FROM Transaction t
            WHERE t.user.id = :userId
              AND t.transactionDate >= :startDate
              AND t.transactionDate <= :endDate
            GROUP BY t.type
            """)
    List<Object[]> sumAmountsByTypeForUserAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Query("""
            SELECT YEAR(t.transactionDate),
                   MONTH(t.transactionDate),
                   t.type,
                   COALESCE(SUM(t.amount), 0)
            FROM Transaction t
            WHERE t.user.id = :userId
              AND t.transactionDate >= :startDate
              AND t.transactionDate <= :endDate
            GROUP BY YEAR(t.transactionDate), MONTH(t.transactionDate), t.type
            ORDER BY YEAR(t.transactionDate) ASC, MONTH(t.transactionDate) ASC
            """)
    List<Object[]> sumMonthlyByTypeForUserAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Query("""
            SELECT t.category,
                   COALESCE(SUM(t.amount), 0),
                   COUNT(t)
            FROM Transaction t
            WHERE t.user.id = :userId
              AND t.type = com.smartfinancemanager.enums.TransactionType.EXPENSE
            GROUP BY t.category
            ORDER BY COALESCE(SUM(t.amount), 0) DESC
            """)
    List<Object[]> sumExpenseCategoriesForUser(@Param("userId") Long userId);

    @Query("""
            SELECT t.category,
                   COALESCE(SUM(t.amount), 0),
                   COUNT(t)
            FROM Transaction t
            WHERE t.user.id = :userId
              AND t.type = com.smartfinancemanager.enums.TransactionType.EXPENSE
              AND t.transactionDate >= :startDate
              AND t.transactionDate <= :endDate
            GROUP BY t.category
            ORDER BY COALESCE(SUM(t.amount), 0) DESC
            """)
    List<Object[]> sumExpenseCategoriesForUserAndDateRange(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
