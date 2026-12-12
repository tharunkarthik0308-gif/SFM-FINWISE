package com.smartfinancemanager.dto;

import com.smartfinancemanager.entity.UserPreference;

import java.time.Instant;

public record UserPreferenceResponse(
        Long id,
        String currency,
        boolean notificationsEnabled,
        String appearance,
        Instant updatedAt
) {
    public static UserPreferenceResponse from(UserPreference preference) {
        return new UserPreferenceResponse(
                preference.getId(),
                preference.getCurrency(),
                preference.isNotificationsEnabled(),
                preference.getAppearance(),
                preference.getUpdatedAt()
        );
    }
}
