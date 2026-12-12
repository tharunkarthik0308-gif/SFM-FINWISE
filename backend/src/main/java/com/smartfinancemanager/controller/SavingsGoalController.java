package com.smartfinancemanager.controller;

import com.smartfinancemanager.dto.GoalContributionRequest;
import com.smartfinancemanager.dto.GoalContributionResponse;
import com.smartfinancemanager.dto.SavingsGoalRequest;
import com.smartfinancemanager.dto.SavingsGoalResponse;
import com.smartfinancemanager.enums.GoalStatus;
import com.smartfinancemanager.service.SavingsGoalService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/goals")
public class SavingsGoalController {

    private final SavingsGoalService savingsGoalService;

    public SavingsGoalController(SavingsGoalService savingsGoalService) {
        this.savingsGoalService = savingsGoalService;
    }

    @GetMapping
    public ResponseEntity<List<SavingsGoalResponse>> getGoals(
            @RequestParam(required = false) GoalStatus status
    ) {
        return ResponseEntity.ok(savingsGoalService.getGoals(status));
    }

    @PostMapping
    public ResponseEntity<SavingsGoalResponse> createGoal(@Valid @RequestBody SavingsGoalRequest request) {
        SavingsGoalResponse created = savingsGoalService.createGoal(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SavingsGoalResponse> getGoalById(@PathVariable Long id) {
        return ResponseEntity.ok(savingsGoalService.getGoalById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SavingsGoalResponse> updateGoal(
            @PathVariable Long id,
            @Valid @RequestBody SavingsGoalRequest request
    ) {
        return ResponseEntity.ok(savingsGoalService.updateGoal(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGoal(@PathVariable Long id) {
        savingsGoalService.deleteGoal(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/contributions")
    public ResponseEntity<GoalContributionResponse> addContribution(
            @PathVariable Long id,
            @Valid @RequestBody GoalContributionRequest request
    ) {
        GoalContributionResponse created = savingsGoalService.addContribution(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/{id}/contributions")
    public ResponseEntity<List<GoalContributionResponse>> getContributions(@PathVariable Long id) {
        return ResponseEntity.ok(savingsGoalService.getContributions(id));
    }

    @PutMapping("/{id}/contributions/{contributionId}")
    public ResponseEntity<GoalContributionResponse> updateContribution(
            @PathVariable Long id,
            @PathVariable Long contributionId,
            @Valid @RequestBody GoalContributionRequest request
    ) {
        return ResponseEntity.ok(savingsGoalService.updateContribution(id, contributionId, request));
    }

    @DeleteMapping("/{id}/contributions/{contributionId}")
    public ResponseEntity<Void> deleteContribution(
            @PathVariable Long id,
            @PathVariable Long contributionId
    ) {
        savingsGoalService.deleteContribution(id, contributionId);
        return ResponseEntity.noContent().build();
    }
}
