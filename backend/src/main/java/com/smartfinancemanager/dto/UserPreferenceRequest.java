package com.smartfinancemanager.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UserPreferenceRequest(
        @NotBlank(message = "Currency is required")
        @Pattern(regexp = "^[A-Za-z]{3}$", message = "Currency must be a 3-letter ISO code")
        String currency,

        @NotNull(message = "notificationsEnabled is required")
        Boolean notificationsEnabled,

        @Size(max = 20, message = "Appearance must not exceed 20 characters")
        String appearance
) {
}
