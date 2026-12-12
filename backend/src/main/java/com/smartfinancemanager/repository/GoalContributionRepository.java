package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.GoalContribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface GoalContributionRepository extends JpaRepository<GoalContribution, Long> {

    List<GoalContribution> findByGoalIdOrderByContributionDateDescIdDesc(Long goalId);

    Optional<GoalContribution> findByIdAndGoalId(Long id, Long goalId);

    @Query("""
            SELECT COALESCE(SUM(c.amount), 0)
            FROM GoalContribution c
            WHERE c.goal.id = :goalId
            """)
    BigDecimal sumAmountByGoalId(@Param("goalId") Long goalId);

    @Modifying
    @Query("DELETE FROM GoalContribution c WHERE c.goal.id = :goalId")
    void deleteByGoalId(@Param("goalId") Long goalId);
}
