export const API_ENDPOINTS = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    logout: "/auth/logout",
    me: "/auth/me"
  },
  dashboard: {
    summary: "/dashboard/summary"
  },
  transactions: {
    list: "/transactions",
    create: "/transactions",
    byId: (id: number) => `/transactions/${id}`,
    summary: "/transactions/summary",
    categorize: "/transactions/categorize",
    categories: "/transactions/categories"
  },
  budgets: {
    list: "/budgets",
    create: "/budgets",
    byId: (id: number) => `/budgets/${id}`
  },
  goals: {
    list: "/goals",
    create: "/goals",
    byId: (id: number) => `/goals/${id}`,
    contributions: (id: number) => `/goals/${id}/contributions`,
    contributionById: (goalId: number, contributionId: number) =>
      `/goals/${goalId}/contributions/${contributionId}`
  },
  settings: {
    budget: "/settings/budget",
    budgetReset: "/settings/budget/reset",
    preferences: "/settings/preferences"
  },
  notifications: {
    list: "/notifications",
    unreadCount: "/notifications/unread-count",
    markRead: (id: number) => `/notifications/${id}/read`,
    readAll: "/notifications/read-all"
  },
  analytics: {
    overview: "/analytics/overview",
    monthly: "/analytics/monthly",
    categories: "/analytics/categories",
    cashflow: "/analytics/cashflow"
  }
};
