package com.smartfinancemanager.repository;

import com.smartfinancemanager.entity.UserPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserPreferenceRepository extends JpaRepository<UserPreference, Long> {

    Optional<UserPreference> findByUserId(Long userId);

    @Modifying
    @Query(value = """
            INSERT INTO user_preferences (user_id, currency, appearance, notifications_enabled, created_at, updated_at)
            VALUES (:userId, 'INR', 'Light', true, NOW(), NOW())
            ON CONFLICT (user_id) DO NOTHING
            """, nativeQuery = true)
    void insertDefaultIfAbsent(@Param("userId") Long userId);
}
