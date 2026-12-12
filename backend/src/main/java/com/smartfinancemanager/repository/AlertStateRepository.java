package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.AlertState;
import com.smartfinancemanager.enums.AlertType;
import com.smartfinancemanager.enums.PeriodType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AlertStateRepository extends JpaRepository<AlertState, Long> {

    Optional<AlertState> findByUserIdAndAlertTypeAndPeriodTypeAndPeriodKey(
            Long userId,
            AlertType alertType,
            PeriodType periodType,
            String periodKey
    );

    List<AlertState> findByUserIdAndPeriodTypeAndPeriodKey(
            Long userId,
            PeriodType periodType,
            String periodKey
    );

    List<AlertState> findByUserId(Long userId);

    @Modifying
    @Query("DELETE FROM AlertState a WHERE a.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
