import { useEffect, useState, type FormEvent } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { PageHeading } from "../components/CyberUI";
import { ThemeGallery } from "../components/ThemeGallery";
import { extractApiError } from "../services/apiClient";
import { useAuth } from "../store/AuthContext";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type { PeriodType, SavingsGoalType } from "../types";
import { getInitials, money } from "../utils/format";

export function SettingsPage() {
  const { user } = useAuth();
  const {
    preferences,
    budgetSettings,
    savePreferences,
    saveBudgetSettings,
    resetBudgetSettings,
    currency: activeCurrency
  } = useFinance();
  const { activeTheme, appliedThemeId } = useTheme();

  const [currency, setCurrency] = useState(preferences?.currency || "INR");
  const [alerts, setAlerts] = useState(preferences?.notificationsEnabled ?? true);

  const [goalType, setGoalType] = useState<SavingsGoalType>(budgetSettings?.savingsGoalType || "FIXED_AMOUNT");
  const [goalAmount, setGoalAmount] = useState(
    budgetSettings?.savingsGoalAmount != null ? String(budgetSettings.savingsGoalAmount) : "0"
  );
  const [goalPct, setGoalPct] = useState(
    budgetSettings?.savingsGoalPercentage != null ? String(budgetSettings.savingsGoalPercentage) : "20"
  );
  const [spendingThreshold, setSpendingThreshold] = useState(
    budgetSettings?.spendingWarningThreshold != null ? String(budgetSettings.spendingWarningThreshold) : ""
  );
  const [savingsFloor, setSavingsFloor] = useState(
    budgetSettings?.minimumSavingsFloor != null ? String(budgetSettings.minimumSavingsFloor) : ""
  );
  const [periodType, setPeriodType] = useState<PeriodType>(budgetSettings?.periodType || "MONTHLY");

  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savingBudget, setSavingBudget] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (preferences) {
      setCurrency(preferences.currency);
      setAlerts(preferences.notificationsEnabled);
    }
  }, [preferences]);

  useEffect(() => {
    if (budgetSettings) {
      setGoalType(budgetSettings.savingsGoalType);
      setGoalAmount(budgetSettings.savingsGoalAmount != null ? String(budgetSettings.savingsGoalAmount) : "0");
      setGoalPct(budgetSettings.savingsGoalPercentage != null ? String(budgetSettings.savingsGoalPercentage) : "20");
      setSpendingThreshold(
        budgetSettings.spendingWarningThreshold != null ? String(budgetSettings.spendingWarningThreshold) : ""
      );
      setSavingsFloor(
        budgetSettings.minimumSavingsFloor != null ? String(budgetSettings.minimumSavingsFloor) : ""
      );
      setPeriodType(budgetSettings.periodType);
    }
  }, [budgetSettings]);

  async function handleSavePreferences(nextCurrency = currency, nextAlerts = alerts) {
    setSavingPrefs(true);
    setFeedback(null);
    try {
      await savePreferences({
        currency: nextCurrency,
        notificationsEnabled: nextAlerts,
        appearance: appliedThemeId
      });
      setFeedback({ type: "success", text: "Preferences saved." });
    } catch (err) {
      setFeedback({ type: "error", text: extractApiError(err, "Failed to update preferences.") });
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleSaveBudgetSettings(e: FormEvent) {
    e.preventDefault();
    setSavingBudget(true);
    setFeedback(null);
    try {
      await saveBudgetSettings({
        savingsGoalType: goalType,
        savingsGoalAmount: goalType === "FIXED_AMOUNT" ? Number(goalAmount || 0) : undefined,
        savingsGoalPercentage: goalType === "PERCENTAGE" ? Number(goalPct || 0) : undefined,
        spendingWarningThreshold: spendingThreshold.trim() !== "" ? Number(spendingThreshold) : undefined,
        minimumSavingsFloor: savingsFloor.trim() !== "" ? Number(savingsFloor) : undefined,
        periodType
      });
      setFeedback({ type: "success", text: "Budget rules and alert thresholds updated." });
    } catch (err) {
      setFeedback({ type: "error", text: extractApiError(err, "Failed to save budget settings.") });
    } finally {
      setSavingBudget(false);
    }
  }

  async function handleResetBudget() {
    setSavingBudget(true);
    setFeedback(null);
    try {
      await resetBudgetSettings(true);
      setFeedback({ type: "success", text: "Budget settings and alert states reset to defaults." });
    } catch (err) {
      setFeedback({ type: "error", text: extractApiError(err, "Failed to reset budget settings.") });
    } finally {
      setSavingBudget(false);
    }
  }

  const initials = getInitials(user?.fullName);

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · PREFERENCES & VISUALS`}
        title="Settings"
        description="Personalize your workspace theme edition, currency display, notifications, and financial rules."
      />

      {feedback && <div className={`status-banner ${feedback.type}`}>{feedback.text}</div>}

      {/* Redesigned Profile Identity Strip */}
      <div className="panel settings-profile-banner glass-card">
        <div className="profile-header">
          <div className="profile-avatar">{initials}</div>
          <div className="settings-title">
            <h2>{user?.fullName || "User"}</h2>
            <p>{user?.email || ""}</p>
            <div className="verified">
              <Check size={13} /> Authenticated JWT Workspace · {activeTheme.code} ({activeTheme.name})
            </div>
          </div>
        </div>
        <div className="settings-profile-stats">
          <div>
            <small>Display currency</small>
            <strong className="tabular-nums">{activeCurrency}</strong>
          </div>
          <div>
            <small>Evaluation cycle</small>
            <strong>{periodType}</strong>
          </div>
          <div>
            <small>Active edition</small>
            <strong>{activeTheme.name}</strong>
          </div>
        </div>
      </div>

      {/* Interactive 8-Theme Visual Gallery with Live Preview */}
      <ThemeGallery onFeedback={setFeedback} />

      <div className="settings-layout">
        <div className="panel settings-card">
          <h3>Workspace Preferences</h3>
          <div className="setting-row">
            <div>
              <strong>Currency</strong>
              <span>Choose your preferred display currency</span>
            </div>
            <select
              aria-label="Display currency"
              value={currency}
              disabled={savingPrefs}
              onChange={(e) => {
                const next = e.target.value;
                setCurrency(next);
                void handleSavePreferences(next, alerts);
              }}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>

          <div className="setting-row">
            <div>
              <strong>Budget notifications</strong>
              <span>Get notified when spending warnings or savings floors trigger</span>
            </div>
            <button
              type="button"
              disabled={savingPrefs}
              className={`toggle ${alerts ? "on" : ""}`}
              aria-label="Toggle budget notifications"
              aria-pressed={alerts}
              onClick={() => {
                const next = !alerts;
                setAlerts(next);
                void handleSavePreferences(currency, next);
              }}
            >
              <i />
            </button>
          </div>

          <div className="settings-divider" />
          <h3>Budget & Savings Rules</h3>
          <p className="settings-hint">
            {budgetSettings?.impactExplanation || "Configure your savings target and independent alert thresholds."}
          </p>
          {budgetSettings?.currentPeriodEvaluation?.validationWarning && (
            <div className="status-banner warn">
              {budgetSettings.currentPeriodEvaluation.validationWarning}
            </div>
          )}

          <form className="form-grid" onSubmit={handleSaveBudgetSettings}>
            <label className="full-field">
              Savings goal type
              <div className="segmented-control" role="tablist" aria-label="Savings goal type" style={{ marginTop: 4 }}>
                <button
                  type="button"
                  className={`segmented-btn ${goalType === "FIXED_AMOUNT" ? "active" : ""}`}
                  onClick={() => setGoalType("FIXED_AMOUNT")}
                >
                  Fixed amount
                </button>
                <button
                  type="button"
                  className={`segmented-btn ${goalType === "PERCENTAGE" ? "active" : ""}`}
                  onClick={() => setGoalType("PERCENTAGE")}
                >
                  Percentage of income
                </button>
              </div>
            </label>
            {goalType === "FIXED_AMOUNT" ? (
              <label>
                Savings goal amount ({activeCurrency})
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={goalAmount}
                  onChange={(e) => setGoalAmount(e.target.value)}
                />
              </label>
            ) : (
              <label>
                Savings goal percentage (%)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  required
                  value={goalPct}
                  onChange={(e) => setGoalPct(e.target.value)}
                />
              </label>
            )}
            <label>
              Spending warning threshold ({activeCurrency})
              <input
                type="number"
                step="0.01"
                min="0"
                value={spendingThreshold}
                onChange={(e) => setSpendingThreshold(e.target.value)}
                placeholder="Optional"
              />
            </label>
            <label>
              Minimum savings floor ({activeCurrency})
              <input
                type="number"
                step="0.01"
                min="0"
                value={savingsFloor}
                onChange={(e) => setSavingsFloor(e.target.value)}
                placeholder="Optional"
              />
            </label>
            <label>
              Evaluation period
              <select value={periodType} onChange={(e) => setPeriodType(e.target.value as PeriodType)}>
                <option value="MONTHLY">Monthly</option>
                <option value="WEEKLY">Weekly</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </label>
            <div className="modal-actions full-field">
              <button type="button" className="button button-ghost" disabled={savingBudget} onClick={handleResetBudget}>
                Reset defaults & alerts
              </button>
              <button type="submit" className="button button-primary" disabled={savingBudget}>
                {savingBudget ? "Saving..." : "Save budget settings"}
              </button>
            </div>
          </form>
        </div>

        <div className="panel security-card glass-card">
          <div className="security-icon"><ShieldCheck size={21} /></div>
          <h3>Vault Security & Live Telemetry</h3>
          <p>
            Your transactions, budgets, savings goals, theme preferences, and alerts are securely persisted in
            PostgreSQL and isolated via JWT token verification.
          </p>
          {budgetSettings?.currentPeriodEvaluation && (
            <div className="security-metrics tabular-nums">
              <div className="security-metric-row">
                <span>Evaluation period</span>
                <b>{budgetSettings.currentPeriodEvaluation.periodKey}</b>
              </div>
              <div className="security-metric-row">
                <span>Period income</span>
                <b>{money(budgetSettings.currentPeriodEvaluation.totalIncome, activeCurrency)}</b>
              </div>
              <div className="security-metric-row">
                <span>Period expenses</span>
                <b>{money(budgetSettings.currentPeriodEvaluation.totalExpenses, activeCurrency)}</b>
              </div>
              <div className="security-metric-row">
                <span>Planned spendable</span>
                <b>{money(budgetSettings.currentPeriodEvaluation.plannedSpendableAmount, activeCurrency)}</b>
              </div>
            </div>
          )}
          <span className="security-status-foot">
            <Check size={14} /> Connected to Spring Boot API
          </span>
        </div>
      </div>
    </>
  );
}
