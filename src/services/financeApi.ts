import apiClient from "./apiClient";
import { API_ENDPOINTS } from "./endpoints";
import type {
  AnalyticsOverview,
  AuthResponse,
  Budget,
  BudgetRequest,
  BudgetSettingRequest,
  BudgetSettings,
  CashFlowAnalytics,
  CategorizeResponse,
  CategoryAnalytics,
  DashboardSummary,
  Goal,
  GoalContribution,
  GoalContributionRequest,
  MonthlyTrendItem,
  NotificationItem,
  PagedResponse,
  SavingsGoalRequest,
  Transaction,
  TransactionRequest,
  TransactionSummary,
  TransactionType,
  User,
  UserPreferenceRequest,
  UserPreferences
} from "../types";

export const authApi = {
  register: async (fullName: string, email: string, password: string) =>
    (await apiClient.post<AuthResponse>(API_ENDPOINTS.auth.register, { fullName, email, password })).data,
  login: async (email: string, password: string) =>
    (await apiClient.post<AuthResponse>(API_ENDPOINTS.auth.login, { email, password })).data,
  me: async () => (await apiClient.get<User>(API_ENDPOINTS.auth.me)).data,
  logout: async () => (await apiClient.post<{ message: string }>(API_ENDPOINTS.auth.logout)).data
};

export const dashboardApi = {
  summary: async () => (await apiClient.get<DashboardSummary>(API_ENDPOINTS.dashboard.summary)).data
};

export interface TransactionQueryParams {
  search?: string;
  type?: TransactionType;
  category?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export const transactionApi = {
  list: async (params: TransactionQueryParams = {}) =>
    (await apiClient.get<PagedResponse<Transaction>>(API_ENDPOINTS.transactions.list, { params })).data,
  summary: async (params: Omit<TransactionQueryParams, "page" | "size" | "sortBy" | "sortDir"> = {}) =>
    (await apiClient.get<TransactionSummary>(API_ENDPOINTS.transactions.summary, { params })).data,
  create: async (payload: TransactionRequest) =>
    (await apiClient.post<Transaction>(API_ENDPOINTS.transactions.create, payload)).data,
  update: async (id: number, payload: TransactionRequest) =>
    (await apiClient.put<Transaction>(API_ENDPOINTS.transactions.byId(id), payload)).data,
  remove: async (id: number) => {
    await apiClient.delete(API_ENDPOINTS.transactions.byId(id));
  },
  categorize: async (title?: string, note?: string) =>
    (await apiClient.post<CategorizeResponse>(API_ENDPOINTS.transactions.categorize, { title, note })).data,
  categories: async () =>
    (
      await apiClient.get<{ expenseCategories: string[]; incomeCategories: string[] }>(
        API_ENDPOINTS.transactions.categories
      )
    ).data
};

export const budgetApi = {
  list: async (month?: number, year?: number) =>
    (await apiClient.get<Budget[]>(API_ENDPOINTS.budgets.list, { params: { month, year } })).data,
  create: async (payload: BudgetRequest) =>
    (await apiClient.post<Budget>(API_ENDPOINTS.budgets.create, payload)).data,
  update: async (id: number, payload: BudgetRequest) =>
    (await apiClient.put<Budget>(API_ENDPOINTS.budgets.byId(id), payload)).data,
  remove: async (id: number) => {
    await apiClient.delete(API_ENDPOINTS.budgets.byId(id));
  }
};

export const goalApi = {
  list: async () => (await apiClient.get<Goal[]>(API_ENDPOINTS.goals.list)).data,
  create: async (payload: SavingsGoalRequest) =>
    (await apiClient.post<Goal>(API_ENDPOINTS.goals.create, payload)).data,
  update: async (id: number, payload: SavingsGoalRequest) =>
    (await apiClient.put<Goal>(API_ENDPOINTS.goals.byId(id), payload)).data,
  remove: async (id: number) => {
    await apiClient.delete(API_ENDPOINTS.goals.byId(id));
  },
  contributions: async (goalId: number) =>
    (await apiClient.get<GoalContribution[]>(API_ENDPOINTS.goals.contributions(goalId))).data,
  addContribution: async (goalId: number, payload: GoalContributionRequest) =>
    (await apiClient.post<GoalContribution>(API_ENDPOINTS.goals.contributions(goalId), payload)).data,
  updateContribution: async (goalId: number, contributionId: number, payload: GoalContributionRequest) =>
    (
      await apiClient.put<GoalContribution>(
        API_ENDPOINTS.goals.contributionById(goalId, contributionId),
        payload
      )
    ).data,
  removeContribution: async (goalId: number, contributionId: number) => {
    await apiClient.delete(API_ENDPOINTS.goals.contributionById(goalId, contributionId));
  }
};

export const settingsApi = {
  getBudgetSettings: async () =>
    (await apiClient.get<BudgetSettings>(API_ENDPOINTS.settings.budget)).data,
  updateBudgetSettings: async (payload: BudgetSettingRequest) =>
    (await apiClient.put<BudgetSettings>(API_ENDPOINTS.settings.budget, payload)).data,
  resetBudgetSettings: async (resetSettings = true) =>
    (
      await apiClient.post<BudgetSettings>(API_ENDPOINTS.settings.budgetReset, null, {
        params: { resetSettings }
      })
    ).data,
  getPreferences: async () =>
    (await apiClient.get<UserPreferences>(API_ENDPOINTS.settings.preferences)).data,
  updatePreferences: async (payload: UserPreferenceRequest) =>
    (await apiClient.put<UserPreferences>(API_ENDPOINTS.settings.preferences, payload)).data
};

export const notificationApi = {
  list: async (unreadOnly?: boolean) =>
    (
      await apiClient.get<NotificationItem[]>(API_ENDPOINTS.notifications.list, {
        params: unreadOnly !== undefined ? { unreadOnly } : undefined
      })
    ).data,
  unreadCount: async () =>
    (await apiClient.get<{ unreadCount: number }>(API_ENDPOINTS.notifications.unreadCount)).data,
  markRead: async (id: number) =>
    (await apiClient.patch<NotificationItem>(API_ENDPOINTS.notifications.markRead(id))).data,
  markAllRead: async () =>
    (await apiClient.patch<{ message: string; markedCount: number }>(API_ENDPOINTS.notifications.readAll)).data
};

export interface AnalyticsFilterParams {
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
  months?: number;
}

export const analyticsApi = {
  overview: async (params: Omit<AnalyticsFilterParams, "months"> = {}) =>
    (await apiClient.get<AnalyticsOverview>(API_ENDPOINTS.analytics.overview, { params })).data,
  monthly: async (params: Omit<AnalyticsFilterParams, "month"> = {}) =>
    (await apiClient.get<MonthlyTrendItem[]>(API_ENDPOINTS.analytics.monthly, { params })).data,
  categories: async (params: Omit<AnalyticsFilterParams, "months"> = {}) =>
    (await apiClient.get<CategoryAnalytics>(API_ENDPOINTS.analytics.categories, { params })).data,
  cashflow: async (params: AnalyticsFilterParams = {}) =>
    (await apiClient.get<CashFlowAnalytics>(API_ENDPOINTS.analytics.cashflow, { params })).data
};
