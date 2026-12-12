package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BudgetRepository extends JpaRepository<Budget, Long> {

    Optional<Budget> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndCategoryIgnoreCaseAndMonthAndYear(
            Long userId,
            String category,
            Integer month,
            Integer year
    );

    boolean existsByUserIdAndCategoryIgnoreCaseAndMonthAndYearAndIdNot(
            Long userId,
            String category,
            Integer month,
            Integer year,
            Long id
    );

    @Query("""
            SELECT b FROM Budget b
            WHERE b.user.id = :userId
              AND (:month IS NULL OR b.month = :month)
              AND (:year IS NULL OR b.year = :year)
            ORDER BY b.year DESC, b.month DESC, b.category ASC
            """)
    List<Budget> findByUserIdAndOptionalPeriod(
            @Param("userId") Long userId,
            @Param("month") Integer month,
            @Param("year") Integer year
    );
}
