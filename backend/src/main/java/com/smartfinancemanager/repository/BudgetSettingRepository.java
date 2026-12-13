package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.BudgetSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BudgetSettingRepository extends JpaRepository<BudgetSetting, Long> {

    Optional<BudgetSetting> findByUserId(Long userId);

    @Modifying
    @Query(value = """
            INSERT INTO budget_settings (
                user_id, savings_goal_type, savings_goal_amount, savings_goal_percentage,
                spending_warning_threshold, minimum_savings_floor, period_type, created_at, updated_at
            )
            VALUES (:userId, 'FIXED_AMOUNT', 0.00, NULL, NULL, NULL, 'MONTHLY', NOW(), NOW())
            ON CONFLICT (user_id) DO NOTHING
            """, nativeQuery = true)
    void insertDefaultIfAbsent(@Param("userId") Long userId);
}
