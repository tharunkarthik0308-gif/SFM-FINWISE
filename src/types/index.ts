export type TransactionType = "INCOME" | "EXPENSE";
export type GoalStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";
export type SavingsGoalType = "FIXED_AMOUNT" | "PERCENTAGE";
export type PeriodType = "MONTHLY" | "WEEKLY" | "YEARLY";
export type NotificationType =
  | "SPENDING_WARNING"
  | "SAVINGS_FLOOR_ALERT"
  | "BUDGET_WARNING"
  | "BUDGET_EXCEEDED"
  | "GOAL_PROGRESS"
  | "SYSTEM";

export interface User {
  id: number;
  fullName: string;
  email: string;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  transactionDate: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionRequest {
  title: string;
  amount: number;
  type: TransactionType;
  category?: string;
  transactionDate: string;
  description?: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface TransactionSummary {
  totalTransactions: number;
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
}

export interface CategorizeResponse {
  suggestedCategory: string;
  confidence: number;
  confidenceLevel: string;
  requiresConfirmation: boolean;
  explanation: string;
  originalNote: string;
}

export interface Budget {
  id: number;
  category: string;
  monthlyLimit: number;
  spent: number;
  color: string;
  remaining?: number;
  percentageUsed?: number;
  overBudget?: boolean;
  month?: number;
  year?: number;
}

export interface BudgetRequest {
  category: string;
  monthlyLimit: number;
  month?: number;
  year?: number;
}

export interface Goal {
  id: number;
  goalName: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  remainingAmount?: number;
  progressPercentage?: number;
  status?: GoalStatus;
}

export interface SavingsGoalRequest {
  goalName: string;
  targetAmount: number;
  targetDate?: string;
  status?: GoalStatus;
}

export interface GoalContribution {
  id: number;
  goalId: number;
  amount: number;
  contributionDate: string;
  description?: string;
  goalSavedAmount: number;
  goalRemainingAmount: number;
  goalProgressPercentage: number;
  goalStatus: GoalStatus;
  createdAt: string;
}

export interface GoalContributionRequest {
  amount: number;
  contributionDate?: string;
  description?: string;
}

export interface FinancialEvaluation {
  periodType: PeriodType;
  periodKey: string;
  periodStart: string;
  periodEnd: string;
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  savingsGoal: number;
  plannedSpendableAmount: number;
  savingsGoalExceedsIncome: boolean;
  validationWarning?: string;
  spendingWarningTriggered: boolean;
  savingsFloorTriggered: boolean;
}

export interface BudgetSettings {
  id: number;
  savingsGoalType: SavingsGoalType;
  savingsGoalAmount?: number;
  savingsGoalPercentage?: number;
  spendingWarningThreshold?: number;
  minimumSavingsFloor?: number;
  periodType: PeriodType;
  currentPeriodEvaluation?: FinancialEvaluation;
  impactExplanation?: string;
  updatedAt?: string;
}

export interface BudgetSettingRequest {
  savingsGoalType: SavingsGoalType;
  savingsGoalAmount?: number;
  savingsGoalPercentage?: number;
  spendingWarningThreshold?: number;
  minimumSavingsFloor?: number;
  periodType: PeriodType;
}

export interface UserPreferences {
  id: number;
  currency: string;
  notificationsEnabled: boolean;
  appearance: string;
  updatedAt?: string;
}

export interface UserPreferenceRequest {
  currency: string;
  notificationsEnabled: boolean;
  appearance?: string;
}

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  thresholdAmount?: number;
  currentAmount?: number;
  periodKey?: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  remainingBalance: number;
  plannedSpendableAmount: number;
  totalSavingsGoal: number;
  currentMonthIncome: number;
  currentMonthExpenses: number;
  currentMonthRemainingBalance: number;
  activeBudgetCount: number;
  activeSavingsGoalsCount: number;
  unreadNotificationCount: number;
  savingsGoalExceedsIncome: boolean;
  validationWarning?: string;
  spendingWarningTriggered: boolean;
  savingsFloorTriggered: boolean;
  budgets: Budget[];
  savingsGoals: Goal[];
  recentTransactions: Transaction[];
}

export interface MonthlyTrendItem {
  year: number;
  month: number;
  monthLabel: string;
  periodKey: string;
  income: number;
  expenses: number;
  netSavings: number;
  savingsRate: number;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  transactionCount: number;
  color: string;
}

export interface CategoryAnalytics {
  periodStart?: string;
  periodEnd?: string;
  totalExpenses: number;
  categories: CategoryBreakdownItem[];
}

export interface AnalyticsOverview {
  periodStart: string;
  periodEnd: string;
  previousPeriodStart: string;
  previousPeriodEnd: string;
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  savingsRate: number;
  transactionCount: number;
  previousPeriodIncome: number;
  previousPeriodExpenses: number;
  previousPeriodNetCashFlow: number;
  previousPeriodSavingsRate: number;
  incomeChangePercentage: number;
  expenseChangePercentage: number;
  netCashFlowChangePercentage: number;
  allTimeIncome: number;
  allTimeExpenses: number;
  allTimeNetCashFlow: number;
  topExpenseCategories: CategoryBreakdownItem[];
}

export interface CashFlowAnalytics {
  periodStart: string;
  periodEnd: string;
  previousPeriodStart: string;
  previousPeriodEnd: string;
  totalInflow: number;
  totalOutflow: number;
  netCashFlow: number;
  savingsRate: number;
  previousInflow: number;
  previousOutflow: number;
  previousNetCashFlow: number;
  monthlyCashFlow: MonthlyTrendItem[];
}
