import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Activity, ArrowDownLeft, ArrowUpRight, Bell, BookOpen, BriefcaseBusiness, Car, Check,
  ChevronLeft, ChevronRight, CircleDollarSign, CircleHelp, CreditCard, Download, Ellipsis,
  Gift, Goal, LayoutDashboard, LogOut, Menu, Pencil, Plus, Search, Settings, ShieldCheck,
  ShoppingBag, SlidersHorizontal, Sparkles, Target, Trash2, TrendingDown, TrendingUp, Utensils,
  Wallet, X, Zap
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";
import { extractApiError } from "../services/apiClient";
import { analyticsApi, transactionApi } from "../services/financeApi";
import { useAuth } from "../store/AuthContext";
import { useFinance } from "../store/FinanceContext";
import type {
  AnalyticsOverview,
  Budget,
  CategorizeResponse,
  CategoryAnalytics,
  Goal as GoalItem,
  GoalContribution,
  GoalStatus,
  MonthlyTrendItem,
  NotificationType,
  PagedResponse,
  PeriodType,
  SavingsGoalType,
  Transaction,
  TransactionSummary,
  TransactionType
} from "../types";
import { formatDateTime, money, shortDate } from "../utils/format";

const navItems = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", path: "/transactions", icon: CreditCard },
  { label: "Budgets", path: "/budgets", icon: Wallet },
  { label: "Savings goals", path: "/goals", icon: Target },
  { label: "Analytics", path: "/analytics", icon: Activity }
];

const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Transport",
  "Bills & Utilities",
  "Shopping",
  "Entertainment",
  "Health",
  "Education",
  "Other"
];

const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Bonus",
  "Investments",
  "Gift",
  "Other"
];

const iconFor = (category: string) => {
  const map: Record<string, ReactNode> = {
    Food: <Utensils size={17} />,
    "Food & Dining": <Utensils size={17} />,
    Transport: <Car size={17} />,
    Bills: <Zap size={17} />,
    "Bills & Utilities": <Zap size={17} />,
    Shopping: <ShoppingBag size={17} />,
    Salary: <BriefcaseBusiness size={17} />,
    Freelance: <Sparkles size={17} />,
    Bonus: <CircleDollarSign size={17} />,
    Investments: <TrendingUp size={17} />,
    Gift: <Gift size={17} />,
    Education: <BookOpen size={17} />,
    Health: <ShieldCheck size={17} />,
    Entertainment: <Gift size={17} />
  };
  return map[category] || <CircleDollarSign size={17} />;
};

function getInitials(name?: string) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-shell">
        <div className="panel auth-card">
          <div className="empty-state">Verifying your session...</div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <AuthPage mode="login" />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <AuthPage mode="register" />}
      />
      <Route
        path="/*"
        element={isAuthenticated ? <ProtectedShell /> : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}

function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(fullName, email, password);
      } else {
        await login(email, password);
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(extractApiError(err, isRegister ? "Registration failed." : "Login failed."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="panel auth-card">
        <div className="brand">
          <div className="brand-mark"><Activity size={21} /></div>
          <span>fin<span className="brand-light">wise</span></span>
        </div>
        <h2 style={{ margin: "0 0 6px", font: "800 22px Manrope, sans-serif", color: "#282a3e" }}>
          {isRegister ? "Create your account" : "Welcome back"}
        </h2>
        <p className="auth-sub">
          {isRegister
            ? "Sign up to manage your transactions, budgets, and savings goals."
            : "Sign in with your Smart Finance Manager credentials."}
        </p>

        {error && <div className="status-banner error">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          {isRegister && (
            <label className="full-field">
              Full name
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Chandru M"
              />
            </label>
          )}
          <label className="full-field">
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </label>
          <label className="full-field">
            Password
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? "At least 8 characters" : "Enter password"}
            />
          </label>
          <div className="modal-actions full-field">
            <button className="button button-primary" style={{ width: "100%" }} disabled={submitting} type="submit">
              {submitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </div>
        </form>

        <div className="auth-switch">
          {isRegister ? (
            <>
              Already have an account? <Link to="/login">Sign in</Link>
            </>
          ) : (
            <>
              Don't have an account? <Link to="/register">Create account</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ProtectedShell() {
  const { user, logout } = useAuth();
  const { unreadCount, error } = useFinance();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const title =
    navItems.find((n) => n.path === location.pathname)?.label ||
    (location.pathname === "/notifications" ? "Notifications" : "Settings");

  const initials = getInitials(user?.fullName);

  async function handleLogout() {
    setProfileOpen(false);
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Activity size={21} /></div>
          <span>fin<span className="brand-light">wise</span></span>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
              {item.label === "Overview" && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="workspace-label tools-label">PREFERENCES</div>
        <nav className="side-nav">
          <NavLink
            to="/notifications"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Bell size={18} />
            <span>Notifications</span>
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </NavLink>
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={18} /></div>
            <strong>Need a hand?</strong>
            <p>Our support team is here to help you.</p>
            <button onClick={() => navigate("/settings")}>
              Manage preferences <ChevronRight size={14} />
            </button>
          </div>
          <button className="user-mini" onClick={() => setProfileOpen(!profileOpen)}>
            <div className="avatar">{initials}</div>
            <div className="user-meta">
              <strong>{user?.fullName || "Account"}</strong>
              <span>{user?.email || "Personal account"}</span>
            </div>
            <Ellipsis size={18} />
          </button>
          {profileOpen && (
            <div className="profile-pop">
              <NavLink to="/settings" onClick={() => setProfileOpen(false)}>
                Account settings
              </NavLink>
              <button onClick={handleLogout}>
                <LogOut size={14} /> Sign out
              </button>
            </div>
          )}
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu size={21} />
          </button>
          <div className="breadcrumbs">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>{title}</strong>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Search anything..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const query = topSearch.trim();
                    navigate(query ? `/transactions?search=${encodeURIComponent(query)}` : "/transactions");
                  }
                }}
              />
              <kbd>⌘ K</kbd>
            </div>
            <NavLink to="/notifications" className="icon-button bell-button">
              <Bell size={19} />
              {unreadCount > 0 && <i />}
            </NavLink>
            <div className="top-avatar">{initials}</div>
          </div>
        </header>
        <div className="page-content">
          {error && <div className="status-banner error">{error}</div>}
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function PageHeading({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow || "YOUR FINANCES AT A GLANCE"}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  change,
  positive,
  icon,
  tint,
  footnote = "vs last month"
}: {
  label: string;
  value: string;
  change: string;
  positive?: boolean;
  icon: ReactNode;
  tint: string;
  footnote?: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tint}`}>{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">
        <span className={`change ${positive ? "positive" : "negative"}`}>
          {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {change}
        </span>
        <span>{footnote}</span>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const { dashboardSummary, currency, loading } = useFinance();
  const navigate = useNavigate();

  const [cashflowRange, setCashflowRange] = useState<"6months" | "thisYear">("6months");
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrendItem[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryAnalytics | null>(null);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);

  useEffect(() => {
    if (!dashboardSummary) return;
    let active = true;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    Promise.all([
      cashflowRange === "thisYear" ? analyticsApi.monthly({ year }) : analyticsApi.monthly({ months: 6 }),
      analyticsApi.categories({ month, year }),
      analyticsApi.overview({ month, year })
    ])
      .then(([trends, cats, ov]) => {
        if (!active) return;
        setMonthlyTrends(trends);
        setCategoryData(cats);
        setOverview(ov);
      })
      .catch(() => {
        if (!active) return;
        setMonthlyTrends([]);
      });

    return () => {
      active = false;
    };
  }, [cashflowRange, dashboardSummary]);

  const firstName = user?.fullName?.split(" ")[0] || "there";
  const balance = dashboardSummary?.remainingBalance ?? 0;
  const income = dashboardSummary?.totalIncome ?? 0;
  const expenses = dashboardSummary?.totalExpenses ?? 0;
  const plannedSpendable = dashboardSummary?.plannedSpendableAmount ?? 0;
  const budgets = dashboardSummary?.budgets ?? [];
  const goals = dashboardSummary?.savingsGoals ?? [];
  const recentTransactions = dashboardSummary?.recentTransactions ?? [];

  const monthlyChartData = useMemo(
    () =>
      monthlyTrends.map((m) => ({
        month: m.monthLabel,
        income: m.income,
        expense: m.expenses
      })),
    [monthlyTrends]
  );

  const donutCategories = categoryData?.categories ?? [];
  const donutTotal = categoryData?.totalExpenses ?? 0;

  const incomeChange = overview?.incomeChangePercentage ?? 0;
  const expenseChange = overview?.expenseChangePercentage ?? 0;
  const cashflowChange = overview?.netCashFlowChangePercentage ?? 0;

  const insightTitle = dashboardSummary?.savingsGoalExceedsIncome
    ? "Savings goal adjustment notice"
    : dashboardSummary?.spendingWarningTriggered
      ? "Spending warning threshold reached"
      : dashboardSummary?.savingsFloorTriggered
        ? "Minimum savings floor alert"
        : "Your financial overview is up to date!";

  const insightMessage = dashboardSummary?.validationWarning
    ? dashboardSummary.validationWarning
    : `Current month balance is ${money(dashboardSummary?.currentMonthRemainingBalance ?? 0, currency)} with ${money(plannedSpendable, currency)} planned spendable.`;

  return (
    <>
      <PageHeading
        title={`Good day, ${firstName}`}
        description="Here's what's happening with your money today."
        action={
          <button className="button button-primary" onClick={() => navigate("/transactions?new=1")}>
            <Plus size={17} /> Add transaction
          </button>
        }
      />
      <div className="insight-banner">
        <div className="insight-symbol"><Sparkles size={19} /></div>
        <div>
          <strong>{insightTitle}</strong>
          <span>{loading && !dashboardSummary ? "Loading your latest financial metrics..." : insightMessage}</span>
        </div>
        <button onClick={() => navigate("/analytics")}>
          View insights <ArrowUpRight size={15} />
        </button>
      </div>
      <section className="stats-grid">
        <StatCard
          label="Total balance"
          value={money(balance, currency)}
          change={`${cashflowChange >= 0 ? "+" : ""}${cashflowChange.toFixed(1)}%`}
          positive={cashflowChange >= 0}
          icon={<Wallet size={19} />}
          tint="purple"
        />
        <StatCard
          label="Total income"
          value={money(income, currency)}
          change={`${incomeChange >= 0 ? "+" : ""}${incomeChange.toFixed(1)}%`}
          positive={incomeChange >= 0}
          icon={<ArrowDownLeft size={19} />}
          tint="green"
        />
        <StatCard
          label="Total expenses"
          value={money(expenses, currency)}
          change={`${expenseChange >= 0 ? "+" : ""}${expenseChange.toFixed(1)}%`}
          positive={expenseChange <= 0}
          icon={<ArrowUpRight size={19} />}
          tint="orange"
        />
        <StatCard
          label="Planned spendable"
          value={money(plannedSpendable, currency)}
          change={money(dashboardSummary?.totalSavingsGoal ?? 0, currency)}
          positive={!dashboardSummary?.savingsGoalExceedsIncome}
          icon={<Target size={19} />}
          tint="blue"
          footnote="savings goal"
        />
      </section>
      <section className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Cash flow</h3>
              <p>Track your income and expenses over time</p>
            </div>
            <select
              value={cashflowRange}
              onChange={(e) => setCashflowRange(e.target.value as "6months" | "thisYear")}
            >
              <option value="6months">Last 6 months</option>
              <option value="thisYear">This year</option>
            </select>
          </div>
          <div className="chart-legend">
            <span><i className="legend-dot income-dot" /> Income</span>
            <span><i className="legend-dot expense-dot" /> Expenses</span>
          </div>
          <div className="chart-wrap">
            {monthlyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyChartData} margin={{ top: 12, right: 8, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b7cf6" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#8b7cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#56b8a8" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#56b8a8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eff0f5" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#9a9eaf", fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#9a9eaf", fontSize: 11 }} />
                  <Tooltip
                    formatter={(v: number) => money(v, currency)}
                    contentStyle={{ border: "1px solid #eee", borderRadius: 12, fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="income" stroke="#8b7cf6" strokeWidth={2.5} fill="url(#incomeFill)" />
                  <Area type="monotone" dataKey="expense" stroke="#56b8a8" strokeWidth={2.5} fill="url(#expenseFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state">Add transactions to visualize your monthly cash flow.</div>
            )}
          </div>
        </div>
        <div className="panel spending-panel">
          <div className="panel-heading">
            <div>
              <h3>Spending breakdown</h3>
              <p>Where your money goes this month</p>
            </div>
            <button className="dots-button" onClick={() => navigate("/analytics")} title="View analytics">
              <Ellipsis size={19} />
            </button>
          </div>
          {donutCategories.length > 0 ? (
            <>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutCategories}
                      dataKey="percentage"
                      nameKey="category"
                      innerRadius={67}
                      outerRadius={91}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {donutCategories.map((c) => (
                        <Cell key={c.category} fill={c.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `${v}%`} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{money(donutTotal, currency)}</strong>
                  <span>This month</span>
                </div>
              </div>
              <div className="category-legend">
                {donutCategories.slice(0, 6).map((c) => (
                  <div key={c.category}>
                    <span><i style={{ background: c.color }} />{c.category}</span>
                    <b>{Math.round(c.percentage)}%</b>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">No expenses recorded for this month yet.</div>
          )}
        </div>
      </section>
      <section className="dashboard-grid lower-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent transactions</h3>
              <p>Your latest money movements</p>
            </div>
            <Link to="/transactions" className="text-link">
              See all <ArrowUpRight size={14} />
            </Link>
          </div>
          {recentTransactions.length > 0 ? (
            <TransactionList items={recentTransactions} currency={currency} />
          ) : (
            <div className="empty-state">No transactions yet. Add your first income or expense.</div>
          )}
        </div>
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Budget overview</h3>
              <p>Monthly spending limits</p>
            </div>
            <Link to="/budgets" className="text-link">
              Manage <ArrowUpRight size={14} />
            </Link>
          </div>
          {budgets.length > 0 ? (
            <div className="budget-mini-list">
              {budgets.slice(0, 4).map((b) => (
                <div className="budget-mini" key={b.id}>
                  <div className="budget-mini-head">
                    <span>{b.category}</span>
                    <b>
                      {money(b.spent, currency)} <small>/ {money(b.monthlyLimit, currency)}</small>
                    </b>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min((b.spent / b.monthlyLimit) * 100, 100)}%`,
                        background: b.color
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">No budgets configured for this month yet.</div>
          )}
          <div className="goal-mini">
            <div className="goal-mini-icon"><Target size={18} /></div>
            <div>
              <strong>{goals[0]?.goalName || "Savings goal"}</strong>
              <span>
                {goals[0]
                  ? `${money(goals[0].savedAmount, currency)} saved of ${money(goals[0].targetAmount, currency)}`
                  : "Create your first savings goal"}
              </span>
            </div>
            <b>
              {goals[0]
                ? Math.min(Math.round((goals[0].savedAmount / goals[0].targetAmount) * 100), 100)
                : 0}
              %
            </b>
          </div>
        </div>
      </section>
    </>
  );
}

function TransactionList({
  items,
  currency,
  onDelete
}: {
  items: Transaction[];
  currency: string;
  onDelete?: (id: number) => void;
}) {
  return (
    <div className="transaction-list">
      {items.map((t) => (
        <div className="transaction-row" key={t.id}>
          <div className={`transaction-icon ${t.type === "INCOME" ? "income-bg" : "expense-bg"}`}>
            {iconFor(t.category)}
          </div>
          <div className="transaction-info">
            <strong>{t.title}</strong>
            <span>
              {t.category} · {shortDate(t.transactionDate)}
            </span>
          </div>
          <div className={`transaction-amount ${t.type === "INCOME" ? "amount-income" : "amount-expense"}`}>
            {t.type === "INCOME" ? "+" : "−"}
            {money(t.amount, currency)}
          </div>
          {onDelete && (
            <button className="row-delete" title="Delete transaction" onClick={() => onDelete(t.id)}>
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function Transactions() {
  const { addTransaction, updateTransaction, deleteTransaction, currency } = useFinance();
  const [searchParams, setSearchParams] = useSearchParams();

  const [pagedData, setPagedData] = useState<PagedResponse<Transaction> | null>(null);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [typeFilter, setTypeFilter] = useState<"ALL" | TransactionType>("ALL");
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [startDateFilter, setStartDateFilter] = useState("");
  const [endDateFilter, setEndDateFilter] = useState("");
  const [page, setPage] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [category, setCategory] = useState("AUTO");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<CategorizeResponse | null>(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = {
        search: search.trim() || undefined,
        type: typeFilter === "ALL" ? undefined : typeFilter,
        category: categoryFilter || undefined,
        startDate: startDateFilter || undefined,
        endDate: endDateFilter || undefined
      };
      const [pageResp, sumResp] = await Promise.all([
        transactionApi.list({
          ...queryParams,
          page,
          size: 10,
          sortBy: "transactionDate",
          sortDir: "desc"
        }),
        transactionApi.summary(queryParams)
      ]);
      setPagedData(pageResp);
      setSummary(sumResp);
    } catch (err) {
      setError(extractApiError(err, "Failed to load transactions."));
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, categoryFilter, startDateFilter, endDateFilter, page]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  useEffect(() => {
    const querySearch = searchParams.get("search");
    if (querySearch !== null) {
      setSearch(querySearch);
      setPage(0);
    }
    if (searchParams.get("new") === "1") {
      openNew();
      searchParams.delete("new");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  function openNew() {
    setEditing(null);
    setTitle("");
    setAmount("");
    setType("EXPENSE");
    setCategory("AUTO");
    setDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setFormError(null);
    setSuggestion(null);
    setShowForm(true);
  }

  function openEdit(t: Transaction) {
    setEditing(t);
    setTitle(t.title);
    setAmount(String(t.amount));
    setType(t.type);
    setCategory(t.category);
    setDate(t.transactionDate);
    setDescription(t.description || "");
    setFormError(null);
    setSuggestion(null);
    setShowForm(true);
  }

  async function handleAutoCategorize() {
    setFormError(null);
    if (!title.trim() && !description.trim()) {
      setFormError("Enter a transaction name or description first to auto-categorize.");
      return;
    }
    try {
      const resp = await transactionApi.categorize(title, description);
      setSuggestion(resp);
      setCategory(resp.suggestedCategory);
    } catch (err) {
      setFormError(extractApiError(err, "Could not auto-categorize."));
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const resolvedCategory = category === "AUTO" ? undefined : category;
      const payload = {
        title: title.trim(),
        amount: Number(amount),
        type,
        category: resolvedCategory,
        transactionDate: date,
        description: description.trim() || undefined
      };
      if (editing) {
        await updateTransaction(editing.id, payload);
      } else {
        await addTransaction(payload);
      }
      setShowForm(false);
      await loadTransactions();
    } catch (err) {
      setFormError(extractApiError(err, "Failed to save transaction."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      await deleteTransaction(id);
      await loadTransactions();
    } catch (err) {
      setError(extractApiError(err, "Failed to delete transaction."));
    }
  }

  const rows = pagedData?.content ?? [];
  const totalElements = pagedData?.totalElements ?? 0;
  const totalPages = Math.max(pagedData?.totalPages ?? 1, 1);

  return (
    <>
      <PageHeading
        title="Transactions"
        description="Keep track of every rupee coming in and going out."
        action={
          <button className="button button-primary" onClick={openNew}>
            <Plus size={17} /> Add transaction
          </button>
        }
      />
      {error && <div className="status-banner error">{error}</div>}
      <div className="transaction-summary">
        <div>
          <span>Total transactions</span>
          <strong>{summary?.totalTransactions ?? 0}</strong>
        </div>
        <div>
          <span>Total income</span>
          <strong className="green-text">{money(summary?.totalIncome ?? 0, currency)}</strong>
        </div>
        <div>
          <span>Total expenses</span>
          <strong className="red-text">{money(summary?.totalExpenses ?? 0, currency)}</strong>
        </div>
      </div>
      <div className="panel table-panel">
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder="Search transactions..."
            />
          </div>
          <div className="toolbar-right">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as "ALL" | TransactionType);
                setPage(0);
              }}
            >
              <option value="ALL">All types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expenses</option>
            </select>
            <button className="filter-button" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal size={16} /> Filters
            </button>
          </div>
        </div>
        {showFilters && (
          <div className="inline-filters">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All categories</option>
              {[...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES.filter((c) => c !== "Other")].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="date"
              value={startDateFilter}
              onChange={(e) => {
                setStartDateFilter(e.target.value);
                setPage(0);
              }}
              aria-label="Start date"
            />
            <input
              type="date"
              value={endDateFilter}
              onChange={(e) => {
                setEndDateFilter(e.target.value);
                setPage(0);
              }}
              aria-label="End date"
            />
            <button
              type="button"
              className="button button-ghost small-button"
              onClick={() => {
                setCategoryFilter("");
                setStartDateFilter("");
                setEndDateFilter("");
                setPage(0);
              }}
            >
              Clear
            </button>
          </div>
        )}
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>TYPE</th>
                <th className="align-right">AMOUNT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className="table-transaction">
                      <div className={`transaction-icon small ${t.type === "INCOME" ? "income-bg" : "expense-bg"}`}>
                        {iconFor(t.category)}
                      </div>
                      <strong>{t.title}</strong>
                    </div>
                  </td>
                  <td><span className="category-pill">{t.category}</span></td>
                  <td>{shortDate(t.transactionDate)}</td>
                  <td>
                    <span className={`type-pill ${t.type === "INCOME" ? "type-income" : "type-expense"}`}>
                      {t.type === "INCOME" ? "Income" : "Expense"}
                    </span>
                  </td>
                  <td className={`align-right table-amount ${t.type === "INCOME" ? "green-text" : "red-text"}`}>
                    {t.type === "INCOME" ? "+" : "−"}
                    {money(t.amount, currency)}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button onClick={() => openEdit(t)} title="Edit"><Pencil size={15} /></button>
                      <button onClick={() => handleDelete(t.id)} title="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && rows.length === 0 && <div className="empty-state">Loading transactions...</div>}
          {!loading && rows.length === 0 && (
            <div className="empty-state">No transactions found. Try another search or add a transaction.</div>
          )}
        </div>
        <div className="table-footer">
          Showing <b>{rows.length}</b> of <b>{totalElements}</b> transactions (Page {page + 1} of {totalPages})
          <span>
            <button disabled={pagedData?.first ?? true} onClick={() => setPage((p) => Math.max(0, p - 1))}>
              <ChevronLeft size={15} />
            </button>
            <button className="current-page">{page + 1}</button>
            <button disabled={pagedData?.last ?? true} onClick={() => setPage((p) => p + 1)}>
              <ChevronRight size={15} />
            </button>
          </span>
        </div>
      </div>

      {showForm && (
        <Modal title={editing ? "Edit transaction" : "Add transaction"} onClose={() => setShowForm(false)}>
          {formError && <div className="status-banner error">{formError}</div>}
          {suggestion && (
            <div className={`status-banner ${suggestion.requiresConfirmation ? "warn" : "success"}`}>
              <span>
                Suggested: <b>{suggestion.suggestedCategory}</b> ({suggestion.confidenceLevel}) — {suggestion.explanation}
              </span>
            </div>
          )}
          <form className="form-grid" onSubmit={submit}>
            <label className="full-field">
              Transaction name
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Grocery shopping"
              />
            </label>
            <label>
              Amount ({currency})
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </label>
            <label>
              Type
              <select
                value={type}
                onChange={(e) => {
                  const nextType = e.target.value as TransactionType;
                  setType(nextType);
                  setCategory(nextType === "EXPENSE" ? "AUTO" : "Salary");
                }}
              >
                <option value="EXPENSE">Expense</option>
                <option value="INCOME">Income</option>
              </select>
            </label>
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {type === "EXPENSE" && <option value="AUTO">Auto-detect from title/note</option>}
                {(type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Date
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="full-field">
              Description (optional)
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a note..."
              />
            </label>
            <div className="modal-actions full-field">
              {type === "EXPENSE" && (
                <button
                  type="button"
                  className="button button-soft"
                  style={{ marginRight: "auto" }}
                  onClick={handleAutoCategorize}
                >
                  <Sparkles size={14} /> Suggest category
                </button>
              )}
              <button type="button" className="button button-ghost" onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button className="button button-primary" disabled={submitting} type="submit">
                {submitting ? "Saving..." : editing ? "Save changes" : "Add transaction"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button onClick={onClose}><X size={19} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Budgets() {
  const { budgets, refreshBudgets, addBudget, updateBudget, deleteBudget, currency } = useFinance();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [limit, setLimit] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    void refreshBudgets(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear, refreshBudgets]);

  const total = budgets.reduce((s, b) => s + b.monthlyLimit, 0);
  const spent = budgets.reduce((s, b) => s + b.spent, 0);

  function openCreate() {
    setEditing(null);
    const available = EXPENSE_CATEGORIES.filter((c) => !budgets.some((b) => b.category === c));
    setCategory(available[0] || EXPENSE_CATEGORIES[0]);
    setLimit("");
    setFormError(null);
    setShow(true);
  }

  function openEdit(b: Budget) {
    setEditing(b);
    setCategory(b.category);
    setLimit(String(b.monthlyLimit));
    setFormError(null);
    setShow(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const payload = {
        category,
        monthlyLimit: Number(limit),
        month: selectedMonth,
        year: selectedYear
      };
      if (editing) {
        await updateBudget(editing.id, payload);
      } else {
        await addBudget(payload);
      }
      setShow(false);
    } catch (err) {
      setFormError(extractApiError(err, "Failed to save budget."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      await deleteBudget(id);
    } catch (err) {
      setError(extractApiError(err, "Failed to delete budget."));
    }
  }

  const monthLabel = new Date(selectedYear, selectedMonth - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });

  return (
    <>
      <PageHeading
        title="Budgets"
        description="Plan your spending and stay in control of your monthly limits."
        action={
          <button className="button button-primary" onClick={openCreate}>
            <Plus size={17} /> Create budget
          </button>
        }
      />
      {error && <div className="status-banner error">{error}</div>}
      <div className="budget-overview">
        <div>
          <span>Total monthly budget</span>
          <strong>{money(total, currency)}</strong>
        </div>
        <div>
          <span>Amount spent</span>
          <strong>{money(spent, currency)}</strong>
        </div>
        <div>
          <span>Remaining</span>
          <strong className={total - spent >= 0 ? "green-text" : "red-text"}>
            {money(total - spent, currency)}
          </strong>
        </div>
        <div className="budget-overview-progress">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${total ? Math.min((spent / total) * 100, 100) : 0}%` }} />
          </div>
          <small>{total ? Math.round((spent / total) * 100) : 0}% of your monthly budget used</small>
        </div>
      </div>
      <div className="section-title">
        <div>
          <h3>Category budgets</h3>
          <p>{monthLabel}</p>
        </div>
        <div className="toolbar-right">
          <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))}>
            {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(2026, m - 1, 1).toLocaleDateString("en-IN", { month: "short" })}
              </option>
            ))}
          </select>
          <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))}>
            {[selectedYear - 1, selectedYear, selectedYear + 1].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>
      {budgets.length > 0 ? (
        <div className="budget-grid">
          {budgets.map((b) => {
            const pct = b.percentageUsed ?? (b.monthlyLimit ? (b.spent / b.monthlyLimit) * 100 : 0);
            const remaining = b.remaining ?? b.monthlyLimit - b.spent;
            const isOver = b.overBudget ?? b.spent > b.monthlyLimit;
            return (
              <div className="panel budget-card" key={b.id}>
                <div className="budget-card-top">
                  <div className="budget-card-icon" style={{ background: `${b.color}18`, color: b.color }}>
                    {iconFor(b.category)}
                  </div>
                  <span className={`budget-status ${isOver ? "over" : ""}`}>
                    {isOver ? "Over budget" : "On track"}
                  </span>
                  <button className="dots-button" title="Edit budget" onClick={() => openEdit(b)}>
                    <Pencil size={15} />
                  </button>
                  <button className="dots-button" title="Delete budget" onClick={() => handleDelete(b.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
                <h3>{b.category}</h3>
                <div className="budget-numbers">
                  <strong>{money(b.spent, currency)}</strong>
                  <span>of {money(b.monthlyLimit, currency)}</span>
                </div>
                <div className="progress-track large">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(pct, 100)}%`, background: b.color }}
                  />
                </div>
                <div className="budget-card-foot">
                  <span>{Math.round(pct)}% used</span>
                  <b>{remaining >= 0 ? `${money(remaining, currency)} left` : `${money(Math.abs(remaining), currency)} over`}</b>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <div className="empty-state">No budgets created for {monthLabel}. Create one to track category spending.</div>
        </div>
      )}

      {show && (
        <Modal title={editing ? "Edit budget" : "Create a budget"} onClose={() => setShow(false)}>
          {formError && <div className="status-banner error">{formError}</div>}
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="full-field">
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="full-field">
              Monthly limit ({currency})
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                placeholder="Enter amount"
              />
            </label>
            <div className="modal-actions full-field">
              <button type="button" className="button button-ghost" onClick={() => setShow(false)}>
                Cancel
              </button>
              <button className="button button-primary" disabled={submitting} type="submit">
                {submitting ? "Saving..." : editing ? "Save changes" : "Create budget"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Goals() {
  const {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    fetchContributions,
    addContribution,
    deleteContribution,
    currency
  } = useFinance();

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalItem | null>(null);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [date, setDate] = useState("2027-06-30");
  const [goalStatus, setGoalStatus] = useState<GoalStatus>("ACTIVE");

  const [contributeGoal, setContributeGoal] = useState<GoalItem | null>(null);
  const [amount, setAmount] = useState("");
  const [contribDate, setContribDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [contribDesc, setContribDesc] = useState("");

  const [historyGoal, setHistoryGoal] = useState<GoalItem | null>(null);
  const [contributions, setContributions] = useState<GoalContribution[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);

  function openNewGoal() {
    setEditingGoal(null);
    setName("");
    setTarget("");
    setDate("2027-06-30");
    setGoalStatus("ACTIVE");
    setModalError(null);
    setShowGoalModal(true);
  }

  function openEditGoal(g: GoalItem) {
    setEditingGoal(g);
    setName(g.goalName);
    setTarget(String(g.targetAmount));
    setDate(g.targetDate || "");
    setGoalStatus(g.status || "ACTIVE");
    setModalError(null);
    setShowGoalModal(true);
  }

  async function handleGoalSubmit(e: FormEvent) {
    e.preventDefault();
    setModalError(null);
    setSubmitting(true);
    try {
      const payload = {
        goalName: name.trim(),
        targetAmount: Number(target),
        targetDate: date || undefined,
        status: editingGoal ? goalStatus : undefined
      };
      if (editingGoal) {
        await updateGoal(editingGoal.id, payload);
      } else {
        await addGoal(payload);
      }
      setShowGoalModal(false);
    } catch (err) {
      setModalError(extractApiError(err, "Failed to save goal."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteGoal(id: number) {
    setError(null);
    try {
      await deleteGoal(id);
    } catch (err) {
      setError(extractApiError(err, "Failed to delete goal."));
    }
  }

  async function handleContributionSubmit(e: FormEvent) {
    e.preventDefault();
    if (!contributeGoal) return;
    setModalError(null);
    setSubmitting(true);
    try {
      await addContribution(contributeGoal.id, {
        amount: Number(amount),
        contributionDate: contribDate || undefined,
        description: contribDesc.trim() || undefined
      });
      setContributeGoal(null);
    } catch (err) {
      setModalError(extractApiError(err, "Failed to add contribution."));
    } finally {
      setSubmitting(false);
    }
  }

  async function openHistory(g: GoalItem) {
    setHistoryGoal(g);
    setHistoryLoading(true);
    setModalError(null);
    try {
      const list = await fetchContributions(g.id);
      setContributions(list);
    } catch (err) {
      setModalError(extractApiError(err, "Failed to load contribution history."));
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleDeleteContribution(goalId: number, contributionId: number) {
    setModalError(null);
    try {
      await deleteContribution(goalId, contributionId);
      const updated = await fetchContributions(goalId);
      setContributions(updated);
    } catch (err) {
      setModalError(extractApiError(err, "Failed to remove contribution."));
    }
  }

  return (
    <>
      <PageHeading
        title="Savings goals"
        description="Little by little, your goals are getting closer."
        action={
          <button className="button button-primary" onClick={openNewGoal}>
            <Plus size={17} /> New goal
          </button>
        }
      />
      {error && <div className="status-banner error">{error}</div>}
      <div className="goal-hero">
        <div className="goal-hero-copy">
          <div className="eyebrow light-eyebrow">YOUR SAVINGS JOURNEY</div>
          <h2>Every rupee brings you closer.</h2>
          <p>You've saved {money(totalSaved, currency)} towards your dreams. Keep building your future.</p>
          <div className="goal-total">
            <strong>{money(totalSaved, currency)}</strong>
            <span>of {money(totalTarget, currency)} total target</span>
          </div>
          <div className="hero-progress">
            <div style={{ width: `${totalTarget ? Math.min((totalSaved / totalTarget) * 100, 100) : 0}%` }} />
          </div>
        </div>
        <div className="goal-hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-coin"><Target size={44} /></div>
          <span className="sparkle s1">✦</span>
          <span className="sparkle s2">✧</span>
        </div>
      </div>
      <div className="section-title">
        <div>
          <h3>Your goals</h3>
          <p>Stay focused on what matters to you</p>
        </div>
        <span className="goal-count">{goals.filter((g) => g.status === "ACTIVE").length} active goals</span>
      </div>
      {goals.length > 0 ? (
        <div className="goal-grid">
          {goals.map((g) => {
            const pct =
              g.progressPercentage ??
              Math.min(Math.round((g.savedAmount / g.targetAmount) * 100), 100);
            const remaining = g.remainingAmount ?? Math.max(g.targetAmount - g.savedAmount, 0);
            const isCancelled = g.status === "CANCELLED";
            return (
              <div className="panel goal-card" key={g.id}>
                <div className="goal-card-head">
                  <div className="goal-icon"><Goal size={20} /></div>
                  <div className="toolbar-actions">
                    <span className="category-pill">{g.status || "ACTIVE"}</span>
                    <span className="goal-percent">{Math.round(pct)}%</span>
                    <button className="dots-button" title="Edit goal" onClick={() => openEditGoal(g)}>
                      <Pencil size={14} />
                    </button>
                    <button className="dots-button" title="Delete goal" onClick={() => handleDeleteGoal(g.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h3>{g.goalName}</h3>
                <p>{g.targetDate ? `Target date · ${shortDate(g.targetDate)}` : "No target date set"}</p>
                <div className="goal-amounts">
                  <strong>{money(g.savedAmount, currency)}</strong>
                  <span>of {money(g.targetAmount, currency)}</span>
                </div>
                <div className="progress-track large">
                  <div className="progress-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                <div className="goal-card-bottom">
                  <span>{money(remaining, currency)} to go</span>
                  <div className="toolbar-actions">
                    <button className="button button-ghost small-button" onClick={() => openHistory(g)}>
                      History
                    </button>
                    <button
                      className="button button-soft"
                      disabled={isCancelled}
                      onClick={() => {
                        setContributeGoal(g);
                        setAmount("");
                        setContribDate(new Date().toISOString().slice(0, 10));
                        setContribDesc("");
                        setModalError(null);
                      }}
                    >
                      + Add money
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <div className="empty-state">No savings goals yet. Create your first goal to start tracking progress.</div>
        </div>
      )}

      {showGoalModal && (
        <Modal title={editingGoal ? "Edit savings goal" : "Create savings goal"} onClose={() => setShowGoalModal(false)}>
          {modalError && <div className="status-banner error">{modalError}</div>}
          <form className="form-grid" onSubmit={handleGoalSubmit}>
            <label className="full-field">
              Goal name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. New laptop"
              />
            </label>
            <label className="full-field">
              Target amount ({currency})
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Enter target"
              />
            </label>
            <label className={editingGoal ? "" : "full-field"}>
              Target date
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            {editingGoal && (
              <label>
                Status
                <select value={goalStatus} onChange={(e) => setGoalStatus(e.target.value as GoalStatus)}>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </label>
            )}
            <div className="modal-actions full-field">
              <button type="button" className="button button-ghost" onClick={() => setShowGoalModal(false)}>
                Cancel
              </button>
              <button className="button button-primary" disabled={submitting} type="submit">
                {submitting ? "Saving..." : editingGoal ? "Save changes" : "Create goal"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {contributeGoal && (
        <Modal title={`Add to ${contributeGoal.goalName}`} onClose={() => setContributeGoal(null)}>
          {modalError && <div className="status-banner error">{modalError}</div>}
          <form className="form-grid" onSubmit={handleContributionSubmit}>
            <label>
              Contribution amount ({currency})
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </label>
            <label>
              Date
              <input type="date" value={contribDate} onChange={(e) => setContribDate(e.target.value)} />
            </label>
            <label className="full-field">
              Note (optional)
              <input
                value={contribDesc}
                onChange={(e) => setContribDesc(e.target.value)}
                placeholder="e.g. Monthly savings transfer"
              />
            </label>
            <div className="modal-actions full-field">
              <button type="button" className="button button-ghost" onClick={() => setContributeGoal(null)}>
                Cancel
              </button>
              <button className="button button-primary" disabled={submitting} type="submit">
                {submitting ? "Saving..." : "Add contribution"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {historyGoal && (
        <Modal title={`Contributions · ${historyGoal.goalName}`} onClose={() => setHistoryGoal(null)}>
          {modalError && <div className="status-banner error">{modalError}</div>}
          {historyLoading ? (
            <div className="empty-state">Loading contributions...</div>
          ) : contributions.length === 0 ? (
            <div className="empty-state">No contributions added to this goal yet.</div>
          ) : (
            <div className="transaction-list">
              {contributions.map((c) => (
                <div className="transaction-row" key={c.id}>
                  <div className="transaction-info">
                    <strong>{c.description || "Contribution"}</strong>
                    <span>{shortDate(c.contributionDate)}</span>
                  </div>
                  <div className="transaction-amount amount-income">+{money(c.amount, currency)}</div>
                  {historyGoal.status !== "CANCELLED" && (
                    <button
                      className="row-delete"
                      title="Delete contribution"
                      onClick={() => handleDeleteContribution(historyGoal.id, c.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}

function Analytics() {
  const { currency } = useFinance();
  const now = new Date();
  const [periodMode, setPeriodMode] = useState<"currentMonth" | "thisYear" | "custom">("currentMonth");
  const [startDate, setStartDate] = useState(() => `${now.getFullYear()}-01-01`);
  const [endDate, setEndDate] = useState(() => now.toISOString().slice(0, 10));

  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrendItem[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const filterParams =
      periodMode === "custom"
        ? { startDate, endDate }
        : periodMode === "thisYear"
          ? { year }
          : { month, year };

    Promise.all([
      analyticsApi.overview(filterParams),
      periodMode === "custom"
        ? analyticsApi.monthly({ startDate, endDate })
        : periodMode === "thisYear"
          ? analyticsApi.monthly({ year })
          : analyticsApi.monthly({ months: 6 }),
      analyticsApi.categories(filterParams)
    ])
      .then(([ov, trends, cats]) => {
        if (!active) return;
        setOverview(ov);
        setMonthlyTrends(trends);
        setCategoryData(cats);
      })
      .catch((err) => {
        if (!active) return;
        setError(extractApiError(err, "Failed to load analytics."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [periodMode, startDate, endDate]);

  const income = overview?.totalIncome ?? 0;
  const expenses = overview?.totalExpenses ?? 0;
  const savingsRate = overview?.savingsRate ?? 0;
  const netCashFlow = overview?.netCashFlow ?? 0;
  const categoriesList = categoryData?.categories ?? [];

  const barData = useMemo(
    () =>
      monthlyTrends.map((m) => ({
        month: m.monthLabel,
        income: m.income,
        expense: m.expenses
      })),
    [monthlyTrends]
  );

  return (
    <>
      <PageHeading
        title="Analytics"
        description="Understand your habits and make smarter financial decisions."
        action={
          <div className="toolbar-right">
            <select value={periodMode} onChange={(e) => setPeriodMode(e.target.value as any)}>
              <option value="currentMonth">This month</option>
              <option value="thisYear">This year</option>
              <option value="custom">Custom range</option>
            </select>
            <button className="button button-ghost" onClick={() => window.print()}>
              <Download size={16} /> Export report
            </button>
          </div>
        }
      />
      {periodMode === "custom" && (
        <div className="panel" style={{ marginBottom: 17, padding: "12px 16px" }}>
          <div className="toolbar-actions">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <span>to</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
      )}
      {error && <div className="status-banner error">{error}</div>}
      <div className="stats-grid analytics-stats">
        <StatCard
          label="Income"
          value={money(income, currency)}
          change={`${(overview?.incomeChangePercentage ?? 0) >= 0 ? "+" : ""}${(overview?.incomeChangePercentage ?? 0).toFixed(1)}%`}
          positive={(overview?.incomeChangePercentage ?? 0) >= 0}
          icon={<ArrowDownLeft size={19} />}
          tint="green"
          footnote="vs previous period"
        />
        <StatCard
          label="Expenses"
          value={money(expenses, currency)}
          change={`${(overview?.expenseChangePercentage ?? 0) >= 0 ? "+" : ""}${(overview?.expenseChangePercentage ?? 0).toFixed(1)}%`}
          positive={(overview?.expenseChangePercentage ?? 0) <= 0}
          icon={<ArrowUpRight size={19} />}
          tint="orange"
          footnote="vs previous period"
        />
        <StatCard
          label="Savings rate"
          value={`${Math.round(savingsRate)}%`}
          change={`${(overview?.previousPeriodSavingsRate ?? 0).toFixed(1)}% prev`}
          positive={savingsRate >= 0}
          icon={<Target size={19} />}
          tint="purple"
          footnote="period savings"
        />
        <StatCard
          label="Net cash flow"
          value={money(netCashFlow, currency)}
          change={`${(overview?.netCashFlowChangePercentage ?? 0) >= 0 ? "+" : ""}${(overview?.netCashFlowChangePercentage ?? 0).toFixed(1)}%`}
          positive={netCashFlow >= 0}
          icon={<Activity size={19} />}
          tint="blue"
          footnote="vs previous period"
        />
      </div>
      <div className="dashboard-grid analytics-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Income vs expenses</h3>
              <p>Monthly comparison ({currency})</p>
            </div>
          </div>
          <div className="chart-wrap tall-chart">
            {loading && barData.length === 0 ? (
              <div className="empty-state">Loading analytics...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid stroke="#eff0f5" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: number) => money(v, currency)} />
                  <Legend />
                  <Bar dataKey="income" fill="#8b7cf6" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="expense" fill="#56b8a8" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Expense categories</h3>
              <p>Based on your recorded expenses</p>
            </div>
          </div>
          {categoriesList.length > 0 ? (
            categoriesList.map((d) => (
              <div className="analytics-category" key={d.category}>
                <div>
                  <span>{d.category}</span>
                  <b>{money(d.amount, currency)}</b>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min(d.percentage, 100)}%`, background: d.color }}
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">Add expenses to see category insights.</div>
          )}
        </div>
      </div>
      <div className="panel recommendation">
        <div className="recommend-icon"><Sparkles size={20} /></div>
        <div>
          <strong>A small insight for you</strong>
          <p>
            {income > 0
              ? `Your savings rate for this period is ${savingsRate.toFixed(1)}% with ${money(netCashFlow, currency)} net cash flow.`
              : "Add some transactions to unlock personalized insights."}
          </p>
        </div>
      </div>
    </>
  );
}

function notificationStyle(type: NotificationType) {
  if (type === "SPENDING_WARNING" || type === "BUDGET_WARNING" || type === "BUDGET_EXCEEDED") {
    return { icon: <Zap size={18} />, color: "orange" };
  }
  if (type === "SAVINGS_FLOOR_ALERT" || type === "GOAL_PROGRESS") {
    return { icon: <Target size={18} />, color: "purple" };
  }
  return { icon: <Bell size={18} />, color: "blue" };
}

function Notifications() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useFinance();
  const [error, setError] = useState<string | null>(null);

  async function handleMarkRead(id: number) {
    setError(null);
    try {
      await markNotificationRead(id);
    } catch (err) {
      setError(extractApiError(err, "Failed to mark notification as read."));
    }
  }

  async function handleMarkAll() {
    setError(null);
    try {
      await markAllNotificationsRead();
    } catch (err) {
      setError(extractApiError(err, "Failed to mark all notifications as read."));
    }
  }

  return (
    <>
      <PageHeading
        title="Notifications"
        description="Stay up to date with your financial activity."
        action={
          <button
            className="button button-ghost"
            disabled={unreadCount === 0}
            onClick={handleMarkAll}
          >
            <Check size={16} /> Mark all as read
          </button>
        }
      />
      {error && <div className="status-banner error">{error}</div>}
      <div className="panel notification-panel">
        <div className="notification-panel-head">
          <strong>Recent activity</strong>
          <span>{unreadCount} unread</span>
        </div>
        {notifications.length > 0 ? (
          notifications.map((n) => {
            const style = notificationStyle(n.type);
            return (
              <div className={`notification-row ${n.read ? "is-read" : ""}`} key={n.id}>
                <div className={`notification-icon ${style.color}`}>{style.icon}</div>
                <div className="notification-copy">
                  <strong>{n.title}</strong>
                  <p>{n.message}</p>
                  <span>{formatDateTime(n.createdAt)}</span>
                </div>
                {!n.read && (
                  <button className="mark-read" onClick={() => handleMarkRead(n.id)}>
                    Mark read
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <div className="empty-state">You have no notifications yet.</div>
        )}
      </div>
    </>
  );
}

function SettingsPage() {
  const { user } = useAuth();
  const { preferences, budgetSettings, savePreferences, saveBudgetSettings, resetBudgetSettings, currency: activeCurrency } =
    useFinance();

  const [currency, setCurrency] = useState(preferences?.currency || "INR");
  const [theme, setTheme] = useState(preferences?.appearance || "Light");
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
      setTheme(preferences.appearance);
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

  async function handleSavePreferences(nextCurrency = currency, nextAlerts = alerts, nextTheme = theme) {
    setSavingPrefs(true);
    setFeedback(null);
    try {
      await savePreferences({
        currency: nextCurrency,
        notificationsEnabled: nextAlerts,
        appearance: nextTheme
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

  return (
    <>
      <PageHeading title="Settings" description="Manage your account and personalize your experience." />
      {feedback && <div className={`status-banner ${feedback.type}`}>{feedback.text}</div>}
      <div className="settings-layout">
        <div className="panel settings-card">
          <div className="settings-title">
            <div className="settings-avatar">{getInitials(user?.fullName)}</div>
            <div>
              <h3>{user?.fullName || "Account"}</h3>
              <p>{user?.email}</p>
              <span className="verified"><ShieldCheck size={13} /> Authenticated account</span>
            </div>
          </div>
          <div className="settings-divider" />
          <h3>Preferences</h3>
          <div className="setting-row">
            <div>
              <strong>Currency</strong>
              <span>Choose your preferred display currency</span>
            </div>
            <select
              value={currency}
              disabled={savingPrefs}
              onChange={(e) => {
                const next = e.target.value;
                setCurrency(next);
                void handleSavePreferences(next, alerts, theme);
              }}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div className="setting-row">
            <div>
              <strong>Appearance</strong>
              <span>Customize how Finwise looks</span>
            </div>
            <select
              value={theme}
              disabled={savingPrefs}
              onChange={(e) => {
                const next = e.target.value;
                setTheme(next);
                void handleSavePreferences(currency, alerts, next);
              }}
            >
              <option value="Light">Light</option>
              <option value="Dark">Dark</option>
              <option value="System">System</option>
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
              onClick={() => {
                const next = !alerts;
                setAlerts(next);
                void handleSavePreferences(currency, next, theme);
              }}
            >
              <i />
            </button>
          </div>

          <div className="settings-divider" />
          <h3>Budget & Savings Rules</h3>
          <p style={{ fontSize: 10, color: "#999bac", marginTop: 4, marginBottom: 14 }}>
            {budgetSettings?.impactExplanation || "Configure your savings target and independent alert thresholds."}
          </p>
          {budgetSettings?.currentPeriodEvaluation?.validationWarning && (
            <div className="status-banner warn">
              {budgetSettings.currentPeriodEvaluation.validationWarning}
            </div>
          )}
          <form className="form-grid" onSubmit={handleSaveBudgetSettings}>
            <label>
              Savings goal type
              <select value={goalType} onChange={(e) => setGoalType(e.target.value as SavingsGoalType)}>
                <option value="FIXED_AMOUNT">Fixed amount</option>
                <option value="PERCENTAGE">Percentage of income</option>
              </select>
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
            <label className="full-field">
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
        <div className="panel security-card">
          <div className="security-icon"><ShieldCheck size={21} /></div>
          <h3>Your data stays yours.</h3>
          <p>
            Your transactions, budgets, savings goals, preferences, and alerts are securely persisted in PostgreSQL and
            protected by JWT authentication.
          </p>
          {budgetSettings?.currentPeriodEvaluation && (
            <p style={{ marginTop: 12 }}>
              Planned spendable ({budgetSettings.currentPeriodEvaluation.periodKey}):{" "}
              <b>{money(budgetSettings.currentPeriodEvaluation.plannedSpendableAmount, activeCurrency)}</b>
            </p>
          )}
          <span><Check size={14} /> Connected to Spring Boot API</span>
        </div>
      </div>
    </>
  );
}

export default App;
