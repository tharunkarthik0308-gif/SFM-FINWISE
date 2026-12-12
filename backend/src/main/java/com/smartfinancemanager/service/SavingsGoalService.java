package com.smartfinancemanager.service;

import com.smartfinancemanager.dto.GoalContributionRequest;
import com.smartfinancemanager.dto.GoalContributionResponse;
import com.smartfinancemanager.dto.SavingsGoalRequest;
import com.smartfinancemanager.dto.SavingsGoalResponse;
import com.smartfinancemanager.entity.GoalContribution;
import com.smartfinancemanager.entity.SavingsGoal;
import com.smartfinancemanager.entity.User;
import com.smartfinancemanager.enums.GoalStatus;
import com.smartfinancemanager.exception.BadRequestException;
import com.smartfinancemanager.exception.ResourceNotFoundException;
import com.smartfinancemanager.exception.UnauthorizedException;
import com.smartfinancemanager.repository.GoalContributionRepository;
import com.smartfinancemanager.repository.SavingsGoalRepository;
import com.smartfinancemanager.repository.UserRepository;
import com.smartfinancemanager.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
public class SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final GoalContributionRepository goalContributionRepository;
    private final UserRepository userRepository;

    public SavingsGoalService(
            SavingsGoalRepository savingsGoalRepository,
            GoalContributionRepository goalContributionRepository,
            UserRepository userRepository
    ) {
        this.savingsGoalRepository = savingsGoalRepository;
        this.goalContributionRepository = goalContributionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public SavingsGoalResponse createGoal(SavingsGoalRequest request) {
        validatePositiveAmount(request.targetAmount(), "Target amount must be greater than zero");
        if (request.status() == GoalStatus.COMPLETED) {
            throw new BadRequestException("A new savings goal cannot be marked COMPLETED without contributions");
        }

        Long userId = SecurityUtils.requireCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UnauthorizedException("Authenticated user not found"));

        GoalStatus initialStatus = request.status() == GoalStatus.CANCELLED ? GoalStatus.CANCELLED : GoalStatus.ACTIVE;
        SavingsGoal goal = new SavingsGoal(
                user,
                request.goalName().trim(),
                request.targetAmount().setScale(2, RoundingMode.HALF_UP),
                BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP),
                request.targetDate(),
                initialStatus
        );

        SavingsGoal saved = savingsGoalRepository.saveAndFlush(goal);
        return SavingsGoalResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> getGoals(GoalStatus status) {
        Long userId = SecurityUtils.requireCurrentUserId();
        return savingsGoalRepository.findByUserIdAndOptionalStatus(userId, status).stream()
                .map(SavingsGoalResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public SavingsGoalResponse getGoalById(Long id) {
        SavingsGoal goal = findGoalForCurrentUser(id);
        return SavingsGoalResponse.from(goal);
    }

    @Transactional
    public SavingsGoalResponse updateGoal(Long id, SavingsGoalRequest request) {
        validatePositiveAmount(request.targetAmount(), "Target amount must be greater than zero");
        SavingsGoal goal = findGoalForCurrentUser(id);

        goal.setGoalName(request.goalName().trim());
        goal.setTargetAmount(request.targetAmount().setScale(2, RoundingMode.HALF_UP));
        goal.setTargetDate(request.targetDate());

        BigDecimal totalSaved = fetchSavedAmountFromHistory(goal.getId());
        goal.setSavedAmount(totalSaved);

        if (request.status() == GoalStatus.CANCELLED) {
            goal.setStatus(GoalStatus.CANCELLED);
        } else if (request.status() == GoalStatus.COMPLETED) {
            if (totalSaved.compareTo(goal.getTargetAmount()) < 0) {
                throw new BadRequestException("Goal cannot be marked COMPLETED while savedAmount is less than targetAmount");
            }
            goal.setStatus(GoalStatus.COMPLETED);
        } else if (request.status() == GoalStatus.ACTIVE || goal.getStatus() != GoalStatus.CANCELLED) {
            goal.setStatus(resolveStatusForProgress(totalSaved, goal.getTargetAmount()));
        }

        SavingsGoal updated = savingsGoalRepository.saveAndFlush(goal);
        return SavingsGoalResponse.from(updated);
    }

    @Transactional
    public void deleteGoal(Long id) {
        SavingsGoal goal = findGoalForCurrentUser(id);
        goalContributionRepository.deleteByGoalId(goal.getId());
        savingsGoalRepository.delete(goal);
    }

    @Transactional
    public GoalContributionResponse addContribution(Long goalId, GoalContributionRequest request) {
        validatePositiveAmount(request.amount(), "Contribution amount must be greater than zero");
        SavingsGoal goal = findGoalForCurrentUser(goalId);
        ensureGoalIsModifiable(goal);

        LocalDate date = request.contributionDate() != null ? request.contributionDate() : LocalDate.now();
        GoalContribution contribution = new GoalContribution(
                goal,
                request.amount().setScale(2, RoundingMode.HALF_UP),
                date,
                normalizeDescription(request.description())
        );

        GoalContribution savedContribution = goalContributionRepository.saveAndFlush(contribution);
        SavingsGoal syncedGoal = synchronizeGoalProgress(goal);
        return GoalContributionResponse.from(savedContribution, syncedGoal);
    }

    @Transactional(readOnly = true)
    public List<GoalContributionResponse> getContributions(Long goalId) {
        SavingsGoal goal = findGoalForCurrentUser(goalId);
        return goalContributionRepository.findByGoalIdOrderByContributionDateDescIdDesc(goal.getId()).stream()
                .map(contribution -> GoalContributionResponse.from(contribution, goal))
                .toList();
    }

    @Transactional
    public GoalContributionResponse updateContribution(
            Long goalId,
            Long contributionId,
            GoalContributionRequest request
    ) {
        validatePositiveAmount(request.amount(), "Contribution amount must be greater than zero");
        SavingsGoal goal = findGoalForCurrentUser(goalId);
        ensureGoalIsModifiable(goal);

        GoalContribution contribution = goalContributionRepository.findByIdAndGoalId(contributionId, goal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Goal contribution not found"));

        contribution.setAmount(request.amount().setScale(2, RoundingMode.HALF_UP));
        if (request.contributionDate() != null) {
            contribution.setContributionDate(request.contributionDate());
        }
        contribution.setDescription(normalizeDescription(request.description()));

        GoalContribution updatedContribution = goalContributionRepository.saveAndFlush(contribution);
        SavingsGoal syncedGoal = synchronizeGoalProgress(goal);
        return GoalContributionResponse.from(updatedContribution, syncedGoal);
    }

    @Transactional
    public void deleteContribution(Long goalId, Long contributionId) {
        SavingsGoal goal = findGoalForCurrentUser(goalId);
        ensureGoalIsModifiable(goal);

        GoalContribution contribution = goalContributionRepository.findByIdAndGoalId(contributionId, goal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Goal contribution not found"));

        goalContributionRepository.delete(contribution);
        goalContributionRepository.flush();
        synchronizeGoalProgress(goal);
    }

    private SavingsGoal findGoalForCurrentUser(Long goalId) {
        Long userId = SecurityUtils.requireCurrentUserId();
        return savingsGoalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Savings goal not found"));
    }

    private void ensureGoalIsModifiable(SavingsGoal goal) {
        if (goal.getStatus() == GoalStatus.CANCELLED) {
            throw new BadRequestException("Cannot add or modify contributions for a cancelled goal");
        }
    }

    private SavingsGoal synchronizeGoalProgress(SavingsGoal goal) {
        BigDecimal totalSaved = fetchSavedAmountFromHistory(goal.getId());
        goal.setSavedAmount(totalSaved);
        if (goal.getStatus() != GoalStatus.CANCELLED) {
            goal.setStatus(resolveStatusForProgress(totalSaved, goal.getTargetAmount()));
        }
        return savingsGoalRepository.saveAndFlush(goal);
    }

    private BigDecimal fetchSavedAmountFromHistory(Long goalId) {
        BigDecimal total = goalContributionRepository.sumAmountByGoalId(goalId);
        return (total != null ? total : BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    private GoalStatus resolveStatusForProgress(BigDecimal savedAmount, BigDecimal targetAmount) {
        return savedAmount.compareTo(targetAmount) >= 0 ? GoalStatus.COMPLETED : GoalStatus.ACTIVE;
    }

    private void validatePositiveAmount(BigDecimal amount, String message) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException(message);
        }
    }

    private String normalizeDescription(String description) {
        return description != null ? description.trim() : null;
    }
}
