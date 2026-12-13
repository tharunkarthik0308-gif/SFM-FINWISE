import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { extractApiError } from "../services/apiClient";
import {
  budgetApi,
  dashboardApi,
  goalApi,
  notificationApi,
  settingsApi,
  transactionApi
} from "../services/financeApi";
import type {
  Budget,
  BudgetRequest,
  BudgetSettingRequest,
  BudgetSettings,
  DashboardSummary,
  Goal,
  GoalContribution,
  GoalContributionRequest,
  NotificationItem,
  SavingsGoalRequest,
  Transaction,
  TransactionRequest,
  UserPreferenceRequest,
  UserPreferences
} from "../types";
import { useAuth } from "./AuthContext";

interface FinanceContextValue {
  dashboardSummary: DashboardSummary | null;
  budgets: Budget[];
  goals: Goal[];
  notifications: NotificationItem[];
  unreadCount: number;
  preferences: UserPreferences | null;
  budgetSettings: BudgetSettings | null;
  currency: string;
  loading: boolean;
  error: string | null;
  refreshAll: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
  refreshBudgets: (month?: number, year?: number) => Promise<void>;
  refreshGoals: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  addTransaction: (item: TransactionRequest) => Promise<Transaction>;
  updateTransaction: (id: number, item: TransactionRequest) => Promise<Transaction>;
  deleteTransaction: (id: number) => Promise<void>;
  addBudget: (item: BudgetRequest) => Promise<Budget>;
  updateBudget: (id: number, item: BudgetRequest) => Promise<Budget>;
  deleteBudget: (id: number) => Promise<void>;
  addGoal: (item: SavingsGoalRequest) => Promise<Goal>;
  updateGoal: (id: number, item: SavingsGoalRequest) => Promise<Goal>;
  deleteGoal: (id: number) => Promise<void>;
  fetchContributions: (goalId: number) => Promise<GoalContribution[]>;
  addContribution: (goalId: number, payload: GoalContributionRequest) => Promise<GoalContribution>;
  updateContribution: (
    goalId: number,
    contributionId: number,
    payload: GoalContributionRequest
  ) => Promise<GoalContribution>;
  deleteContribution: (goalId: number, contributionId: number) => Promise<void>;
  markNotificationRead: (id: number) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  savePreferences: (payload: UserPreferenceRequest) => Promise<UserPreferences>;
  saveBudgetSettings: (payload: BudgetSettingRequest) => Promise<BudgetSettings>;
  resetBudgetSettings: (resetSettings?: boolean) => Promise<BudgetSettings>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [dashboardSummary, setDashboardSummary] = useState<DashboardSummary | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [budgetSettings, setBudgetSettings] = useState<BudgetSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshDashboard = useCallback(async () => {
    const summary = await dashboardApi.summary();
    setDashboardSummary(summary);
    setUnreadCount(summary.unreadNotificationCount);
  }, []);

  const refreshBudgets = useCallback(async (month?: number, year?: number) => {
    const list = await budgetApi.list(month, year);
    setBudgets(list);
  }, []);

  const refreshGoals = useCallback(async () => {
    const list = await goalApi.list();
    setGoals(list);
  }, []);

  const refreshNotifications = useCallback(async () => {
    const [list, countResp] = await Promise.all([
      notificationApi.list(),
      notificationApi.unreadCount()
    ]);
    setNotifications(list);
    setUnreadCount(countResp.unreadCount);
  }, []);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    try {
      const now = new Date();
      const [summary, budgetList, goalList, notifList, prefs, bSettings] = await Promise.all([
        dashboardApi.summary(),
        budgetApi.list(now.getMonth() + 1, now.getFullYear()),
        goalApi.list(),
        notificationApi.list(),
        settingsApi.getPreferences(),
        settingsApi.getBudgetSettings()
      ]);
      setDashboardSummary(summary);
      setBudgets(budgetList);
      setGoals(goalList);
      setNotifications(notifList);
      setUnreadCount(summary.unreadNotificationCount);
      setPreferences(prefs);
      setBudgetSettings(bSettings);
    } catch (err) {
      setError(extractApiError(err, "Failed to load financial data."));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setDashboardSummary(null);
      setBudgets([]);
      setGoals([]);
      setNotifications([]);
      setUnreadCount(0);
      setPreferences(null);
      setBudgetSettings(null);
      setError(null);
      return;
    }
    void refreshAll();
  }, [isAuthenticated, refreshAll]);

  const refreshBudgetSettings = useCallback(async () => {
    const bSettings = await settingsApi.getBudgetSettings();
    setBudgetSettings(bSettings);
  }, []);

  const addTransaction = useCallback(
    async (item: TransactionRequest) => {
      const created = await transactionApi.create(item);
      const now = new Date();
      await Promise.all([
        refreshDashboard(),
        refreshBudgets(now.getMonth() + 1, now.getFullYear()),
        refreshNotifications(),
        refreshBudgetSettings()
      ]);
      return created;
    },
    [refreshBudgetSettings, refreshBudgets, refreshDashboard, refreshNotifications]
  );

  const updateTransaction = useCallback(
    async (id: number, item: TransactionRequest) => {
      const updated = await transactionApi.update(id, item);
      const now = new Date();
      await Promise.all([
        refreshDashboard(),
        refreshBudgets(now.getMonth() + 1, now.getFullYear()),
        refreshNotifications(),
        refreshBudgetSettings()
      ]);
      return updated;
    },
    [refreshBudgetSettings, refreshBudgets, refreshDashboard, refreshNotifications]
  );

  const deleteTransaction = useCallback(
    async (id: number) => {
      await transactionApi.remove(id);
      const now = new Date();
      await Promise.all([
        refreshDashboard(),
        refreshBudgets(now.getMonth() + 1, now.getFullYear()),
        refreshNotifications(),
        refreshBudgetSettings()
      ]);
    },
    [refreshBudgetSettings, refreshBudgets, refreshDashboard, refreshNotifications]
  );

  const addBudget = useCallback(
    async (item: BudgetRequest) => {
      const created = await budgetApi.create(item);
      await Promise.all([refreshBudgets(item.month, item.year), refreshDashboard()]);
      return created;
    },
    [refreshBudgets, refreshDashboard]
  );

  const updateBudget = useCallback(
    async (id: number, item: BudgetRequest) => {
      const updated = await budgetApi.update(id, item);
      await Promise.all([refreshBudgets(item.month, item.year), refreshDashboard()]);
      return updated;
    },
    [refreshBudgets, refreshDashboard]
  );

  const deleteBudget = useCallback(
    async (id: number) => {
      await budgetApi.remove(id);
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      await refreshDashboard();
    },
    [refreshDashboard]
  );

  const addGoal = useCallback(
    async (item: SavingsGoalRequest) => {
      const created = await goalApi.create(item);
      await Promise.all([refreshGoals(), refreshDashboard()]);
      return created;
    },
    [refreshGoals, refreshDashboard]
  );

  const updateGoal = useCallback(
    async (id: number, item: SavingsGoalRequest) => {
      const updated = await goalApi.update(id, item);
      await Promise.all([refreshGoals(), refreshDashboard()]);
      return updated;
    },
    [refreshGoals, refreshDashboard]
  );

  const deleteGoal = useCallback(
    async (id: number) => {
      await goalApi.remove(id);
      await Promise.all([refreshGoals(), refreshDashboard()]);
    },
    [refreshGoals, refreshDashboard]
  );

  const fetchContributions = useCallback(async (goalId: number) => {
    return goalApi.contributions(goalId);
  }, []);

  const addContribution = useCallback(
    async (goalId: number, payload: GoalContributionRequest) => {
      const created = await goalApi.addContribution(goalId, payload);
      await Promise.all([refreshGoals(), refreshDashboard()]);
      return created;
    },
    [refreshGoals, refreshDashboard]
  );

  const updateContribution = useCallback(
    async (goalId: number, contributionId: number, payload: GoalContributionRequest) => {
      const updated = await goalApi.updateContribution(goalId, contributionId, payload);
      await Promise.all([refreshGoals(), refreshDashboard()]);
      return updated;
    },
    [refreshGoals, refreshDashboard]
  );

  const deleteContribution = useCallback(
    async (goalId: number, contributionId: number) => {
      await goalApi.removeContribution(goalId, contributionId);
      await Promise.all([refreshGoals(), refreshDashboard()]);
    },
    [refreshGoals, refreshDashboard]
  );

  const markNotificationRead = useCallback(async (id: number) => {
    const updated = await notificationApi.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
    const countResp = await notificationApi.unreadCount();
    setUnreadCount(countResp.unreadCount);
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await notificationApi.markAllRead();
    const nowIso = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true, readAt: n.readAt || nowIso })));
    setUnreadCount(0);
  }, []);

  const savePreferences = useCallback(async (payload: UserPreferenceRequest) => {
    const updated = await settingsApi.updatePreferences(payload);
    setPreferences(updated);
    return updated;
  }, []);

  const saveBudgetSettings = useCallback(
    async (payload: BudgetSettingRequest) => {
      const updated = await settingsApi.updateBudgetSettings(payload);
      setBudgetSettings(updated);
      await Promise.all([refreshDashboard(), refreshNotifications()]);
      return updated;
    },
    [refreshDashboard, refreshNotifications]
  );

  const resetBudgetSettings = useCallback(
    async (resetSettings = true) => {
      const updated = await settingsApi.resetBudgetSettings(resetSettings);
      setBudgetSettings(updated);
      await Promise.all([refreshDashboard(), refreshNotifications()]);
      return updated;
    },
    [refreshDashboard, refreshNotifications]
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      dashboardSummary,
      budgets,
      goals,
      notifications,
      unreadCount,
      preferences,
      budgetSettings,
      currency: preferences?.currency || "INR",
      loading,
      error,
      refreshAll,
      refreshDashboard,
      refreshBudgets,
      refreshGoals,
      refreshNotifications,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      fetchContributions,
      addContribution,
      updateContribution,
      deleteContribution,
      markNotificationRead,
      markAllNotificationsRead,
      savePreferences,
      saveBudgetSettings,
      resetBudgetSettings
    }),
    [
      dashboardSummary,
      budgets,
      goals,
      notifications,
      unreadCount,
      preferences,
      budgetSettings,
      loading,
      error,
      refreshAll,
      refreshDashboard,
      refreshBudgets,
      refreshGoals,
      refreshNotifications,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      addGoal,
      updateGoal,
      deleteGoal,
      fetchContributions,
      addContribution,
      updateContribution,
      deleteContribution,
      markNotificationRead,
      markAllNotificationsRead,
      savePreferences,
      saveBudgetSettings,
      resetBudgetSettings
    ]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const value = useContext(FinanceContext);
  if (!value) throw new Error("useFinance must be used inside FinanceProvider");
  return value;
}
