package com.smartfinancemanager.controller;

import com.smartfinancemanager.dto.BudgetSettingRequest;
import com.smartfinancemanager.dto.BudgetSettingResponse;
import com.smartfinancemanager.dto.UserPreferenceRequest;
import com.smartfinancemanager.dto.UserPreferenceResponse;
import com.smartfinancemanager.service.BudgetSettingService;
import com.smartfinancemanager.service.UserPreferenceService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/settings")
public class SettingsController {

    private final BudgetSettingService budgetSettingService;
    private final UserPreferenceService userPreferenceService;

    public SettingsController(
            BudgetSettingService budgetSettingService,
            UserPreferenceService userPreferenceService
    ) {
        this.budgetSettingService = budgetSettingService;
        this.userPreferenceService = userPreferenceService;
    }

    @GetMapping("/budget")
    public ResponseEntity<BudgetSettingResponse> getBudgetSettings() {
        return ResponseEntity.ok(budgetSettingService.getBudgetSettings());
    }

    @PutMapping("/budget")
    public ResponseEntity<BudgetSettingResponse> updateBudgetSettings(
            @Valid @RequestBody BudgetSettingRequest request
    ) {
        return ResponseEntity.ok(budgetSettingService.updateBudgetSettings(request));
    }

    @PostMapping("/budget/reset")
    public ResponseEntity<BudgetSettingResponse> resetBudgetSettings(
            @RequestParam(defaultValue = "true") boolean resetSettings
    ) {
        return ResponseEntity.ok(budgetSettingService.resetBudgetSettings(resetSettings));
    }

    @GetMapping("/preferences")
    public ResponseEntity<UserPreferenceResponse> getPreferences() {
        return ResponseEntity.ok(userPreferenceService.getPreferences());
    }

    @PutMapping("/preferences")
    public ResponseEntity<UserPreferenceResponse> updatePreferences(
            @Valid @RequestBody UserPreferenceRequest request
    ) {
        return ResponseEntity.ok(userPreferenceService.updatePreferences(request));
    }
}
