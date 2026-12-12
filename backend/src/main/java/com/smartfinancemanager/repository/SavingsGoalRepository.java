package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.SavingsGoal;
import com.smartfinancemanager.enums.GoalStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SavingsGoalRepository extends JpaRepository<SavingsGoal, Long> {

    Optional<SavingsGoal> findByIdAndUserId(Long id, Long userId);

    @Query("""
            SELECT g FROM SavingsGoal g
            WHERE g.user.id = :userId
              AND (:status IS NULL OR g.status = :status)
            ORDER BY g.createdAt DESC, g.id DESC
            """)
    List<SavingsGoal> findByUserIdAndOptionalStatus(
            @Param("userId") Long userId,
            @Param("status") GoalStatus status
    );
}
