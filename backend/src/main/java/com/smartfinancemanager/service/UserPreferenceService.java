package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.UserPreferenceRequest;
import com.smartfinancemanager.dto.UserPreferenceResponse;
import com.smartfinancemanager.entity.UserPreference;
import com.smartfinancemanager.exception.UnauthorizedException;
import com.smartfinancemanager.repository.UserPreferenceRepository;
import com.smartfinancemanager.repository.UserRepository;
import com.smartfinancemanager.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class UserPreferenceService {

    private final UserPreferenceRepository userPreferenceRepository;
    private final UserRepository userRepository;

    public UserPreferenceService(
            UserPreferenceRepository userPreferenceRepository,
            UserRepository userRepository
    ) {
        this.userPreferenceRepository = userPreferenceRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UserPreferenceResponse getPreferences() {
        UserPreference preference = getOrCreatePreference();
        return UserPreferenceResponse.from(preference);
    }

    @Transactional
    public UserPreferenceResponse updatePreferences(UserPreferenceRequest request) {
        UserPreference preference = getOrCreatePreference();
        preference.setCurrency(request.currency().trim().toUpperCase(Locale.ROOT));
        preference.setNotificationsEnabled(Boolean.TRUE.equals(request.notificationsEnabled()));
        if (request.appearance() != null && !request.appearance().isBlank()) {
            preference.setAppearance(request.appearance().trim());
        }
        UserPreference saved = userPreferenceRepository.saveAndFlush(preference);
        return UserPreferenceResponse.from(saved);
    }

    private UserPreference getOrCreatePreference() {
        Long userId = SecurityUtils.requireCurrentUserId();
        return userPreferenceRepository.findByUserId(userId)
                .orElseGet(() -> {
                    if (!userRepository.existsById(userId)) {
                        throw new UnauthorizedException("Authenticated user not found");
                    }
                    userPreferenceRepository.insertDefaultIfAbsent(userId);
                    return userPreferenceRepository.findByUserId(userId)
                            .orElseThrow(() -> new UnauthorizedException("Unable to initialize user preferences"));
                });
    }
}
