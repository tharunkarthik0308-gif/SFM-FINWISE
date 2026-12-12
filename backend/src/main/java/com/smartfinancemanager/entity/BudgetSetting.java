package com.smartfinancemanager.entity;

import com.smartfinancemanager.enums.PeriodType;
import com.smartfinancemanager.enums.SavingsGoalType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(
        name = "budget_settings",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_budget_settings_user", columnNames = "user_id")
        }
)
@EntityListeners(AuditingEntityListener.class)
public class BudgetSetting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_budget_settings_user"))
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "savings_goal_type", nullable = false, length = 20)
    private SavingsGoalType savingsGoalType = SavingsGoalType.FIXED_AMOUNT;

    @Column(name = "savings_goal_amount", precision = 15, scale = 2)
    private BigDecimal savingsGoalAmount = BigDecimal.ZERO;

    @Column(name = "savings_goal_percentage", precision = 5, scale = 2)
    private BigDecimal savingsGoalPercentage;

    @Column(name = "spending_warning_threshold", precision = 15, scale = 2)
    private BigDecimal spendingWarningThreshold;

    @Column(name = "minimum_savings_floor", precision = 15, scale = 2)
    private BigDecimal minimumSavingsFloor;

    @Enumerated(EnumType.STRING)
    @Column(name = "period_type", nullable = false, length = 20)
    private PeriodType periodType = PeriodType.MONTHLY;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public BudgetSetting() {
    }

    public BudgetSetting(User user) {
        this.user = user;
        resetToDefaults();
    }

    public void resetToDefaults() {
        this.savingsGoalType = SavingsGoalType.FIXED_AMOUNT;
        this.savingsGoalAmount = new BigDecimal("0.00");
        this.savingsGoalPercentage = null;
        this.spendingWarningThreshold = null;
        this.minimumSavingsFloor = null;
        this.periodType = PeriodType.MONTHLY;
    }

    public Long getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public SavingsGoalType getSavingsGoalType() {
        return savingsGoalType;
    }

    public void setSavingsGoalType(SavingsGoalType savingsGoalType) {
        this.savingsGoalType = savingsGoalType;
    }

    public BigDecimal getSavingsGoalAmount() {
        return savingsGoalAmount;
    }

    public void setSavingsGoalAmount(BigDecimal savingsGoalAmount) {
        this.savingsGoalAmount = savingsGoalAmount;
    }

    public BigDecimal getSavingsGoalPercentage() {
        return savingsGoalPercentage;
    }

    public void setSavingsGoalPercentage(BigDecimal savingsGoalPercentage) {
        this.savingsGoalPercentage = savingsGoalPercentage;
    }

    public BigDecimal getSpendingWarningThreshold() {
        return spendingWarningThreshold;
    }

    public void setSpendingWarningThreshold(BigDecimal spendingWarningThreshold) {
        this.spendingWarningThreshold = spendingWarningThreshold;
    }

    public BigDecimal getMinimumSavingsFloor() {
        return minimumSavingsFloor;
    }

    public void setMinimumSavingsFloor(BigDecimal minimumSavingsFloor) {
        this.minimumSavingsFloor = minimumSavingsFloor;
    }

    public PeriodType getPeriodType() {
        return periodType;
    }

    public void setPeriodType(PeriodType periodType) {
        this.periodType = periodType;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
