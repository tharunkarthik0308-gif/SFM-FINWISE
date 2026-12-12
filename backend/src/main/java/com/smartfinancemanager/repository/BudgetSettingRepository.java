package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.BudgetSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BudgetSettingRepository extends JpaRepository<BudgetSetting, Long> {

    Optional<BudgetSetting> findByUserId(Long userId);
}
