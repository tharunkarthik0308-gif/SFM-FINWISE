import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart2,
  Ellipsis,
  Flag,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Wallet
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  ChartTooltipCard,
  EmptyStateCard,
  MetallicBalanceCard,
  PageHeading,
  StatCard
} from "../components/CyberUI";
import { analyticsApi } from "../services/financeApi";
import { useAuth } from "../store/AuthContext";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type { AnalyticsOverview, CategoryAnalytics, MonthlyTrendItem, Transaction } from "../types";
import { iconFor } from "../utils/categories";
import { compactMoney, money, shortDate } from "../utils/format";

export function TransactionList({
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
          <div className={`transaction-amount tabular-nums ${t.type === "INCOME" ? "amount-income" : "amount-expense"}`}>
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

export function DashboardPage() {
  const { user } = useAuth();
  const { dashboardSummary, currency, loading } = useFinance();
  const { activeTheme } = useTheme();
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
  const monthIncome = dashboardSummary?.currentMonthIncome ?? 0;
  const monthExpenses = dashboardSummary?.currentMonthExpenses ?? 0;
  const monthBalance = dashboardSummary?.currentMonthRemainingBalance ?? 0;
  const budgets = dashboardSummary?.budgets ?? [];
  const goals = dashboardSummary?.savingsGoals ?? [];
  const recentTransactions = dashboardSummary?.recentTransactions ?? [];

  const incomeColor = activeTheme.tokens["--chart-income"];
  const expenseColor = activeTheme.tokens["--chart-expense"];
  const mutedColor = activeTheme.tokens["--text-muted"];
  const gridColor = activeTheme.tokens["--chart-grid"];
  const paletteColors = activeTheme.chartColors;

  const monthlyChartData = useMemo(
    () =>
      monthlyTrends.map((m) => ({
        month: m.monthLabel,
        Income: m.income,
        Expenses: m.expenses
      })),
    [monthlyTrends]
  );

  const donutCategories = categoryData?.categories ?? [];
  const donutTotal = categoryData?.totalExpenses ?? 0;

  const incomeChange = overview?.incomeChangePercentage ?? 0;
  const expenseChange = overview?.expenseChangePercentage ?? 0;
  const cashflowChange = overview?.netCashFlowChangePercentage ?? 0;

  const hasAlert =
    Boolean(dashboardSummary?.savingsGoalExceedsIncome) ||
    Boolean(dashboardSummary?.spendingWarningTriggered) ||
    Boolean(dashboardSummary?.savingsFloorTriggered);

  const insightTitle = dashboardSummary?.savingsGoalExceedsIncome
    ? "Savings goal adjustment notice"
    : dashboardSummary?.spendingWarningTriggered
      ? "Spending warning threshold reached"
      : dashboardSummary?.savingsFloorTriggered
        ? "Minimum savings floor alert"
        : "Your financial overview is up to date";

  const insightMessage = dashboardSummary?.validationWarning
    ? dashboardSummary.validationWarning
    : `Current month balance is ${money(monthBalance, currency)} with ${money(plannedSpendable, currency)} planned spendable headroom.`;

  const spendableProgress =
    income > 0 ? Math.min(Math.max((plannedSpendable / income) * 100, 0), 100) : 0;

  const primaryGoal = goals[0];
  const primaryGoalPct = primaryGoal && primaryGoal.targetAmount > 0
    ? Math.min(Math.round((primaryGoal.savedAmount / primaryGoal.targetAmount) * 100), 100)
    : 0;

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · OVERVIEW`}
        title={`Good day, ${firstName}`}
        description="Real-time portfolio liquidity, cash flow telemetry, and guardrail monitoring."
        action={
          <div className="toolbar-actions desktop-only-actions">
            <button className="button button-ghost" onClick={() => navigate("/settings")}>
              Budget rules
            </button>
            <button className="button button-primary" onClick={() => navigate("/transactions?new=1")}>
              <Plus size={17} /> Add transaction
            </button>
          </div>
        }
      />

      <div className={`insight-banner glass-card ${hasAlert ? "is-alert" : ""}`}>
        <div className="insight-symbol">
          {hasAlert ? <ShieldAlert size={18} /> : <Sparkles size={18} />}
        </div>
        <div className="insight-copy">
          <strong>{insightTitle}</strong>
          <span>{loading && !dashboardSummary ? "Loading your latest financial metrics..." : insightMessage}</span>
        </div>
        <div className="insight-quick-links">
          <button type="button" className="quick-chip" onClick={() => navigate("/budgets")}>
            <Wallet size={13} /> Budgets
          </button>
          <button type="button" className="quick-chip" onClick={() => navigate("/goals")}>
            <Target size={13} /> Goals
          </button>
          <button type="button" className="quick-chip accent" onClick={() => navigate("/analytics")}>
            <BarChart2 size={13} /> View insights <ArrowUpRight size={14} />
          </button>
        </div>
      </div>

      {/* Asymmetric Command Bento Hero */}
      <section className="stats-grid bento-hero-grid">
        <MetallicBalanceCard
          balanceFormatted={money(balance, currency)}
          currency={currency}
          change={`${cashflowChange >= 0 ? "+" : ""}${cashflowChange.toFixed(1)}%`}
          positive={cashflowChange >= 0}
          monthNetFormatted={money(monthBalance, currency)}
          activeBudgets={dashboardSummary?.activeBudgetCount ?? budgets.length}
          activeGoals={dashboardSummary?.activeSavingsGoalsCount ?? goals.length}
        />

        {/* iOS Mobile 4-Tile Quick Actions (Hidden on desktop where toolbar handles CTAs) */}
        <div className="mobile-quick-actions" aria-label="Quick actions">
          <button type="button" className="mobile-quick-tile" onClick={() => navigate("/transactions?new=1")}>
            <span className="mobile-quick-icon primary"><Plus size={19} /></span>
            <span>Add Txn</span>
          </button>
          <button type="button" className="mobile-quick-tile" onClick={() => navigate("/budgets")}>
            <span className="mobile-quick-icon"><Target size={18} /></span>
            <span>Set Budget</span>
          </button>
          <button type="button" className="mobile-quick-tile" onClick={() => navigate("/goals")}>
            <span className="mobile-quick-icon"><Flag size={18} /></span>
            <span>New Goal</span>
          </button>
          <button type="button" className="mobile-quick-tile" onClick={() => navigate("/analytics")}>
            <span className="mobile-quick-icon"><BarChart2 size={18} /></span>
            <span>Analytics</span>
          </button>
        </div>

        {/* iOS Mobile Unified "This Month" Dual Split Card */}
        <div className="panel mobile-month-card">
          <div className="mobile-month-head">
            <span>This Month</span>
            <small className="tabular-nums">Spendable: {money(plannedSpendable, currency)}</small>
          </div>
          <div className="mobile-month-pair">
            <div className="mobile-month-col">
              <span className="mobile-month-arrow pos"><ArrowDownLeft size={15} /></span>
              <div>
                <small>Income</small>
                <strong className="green-text tabular-nums">{money(monthIncome, currency)}</strong>
              </div>
            </div>
            <div className="mobile-month-divider" aria-hidden="true" />
            <div className="mobile-month-col">
              <span className="mobile-month-arrow neg"><ArrowUpRight size={15} /></span>
              <div>
                <small>Expenses</small>
                <strong className="red-text tabular-nums">{money(monthExpenses, currency)}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="telemetry-cluster">
          <div className="telemetry-pair">
            <StatCard
              label="Total income"
              badgeLabel="INFLOW"
              value={money(income, currency)}
              secondaryLine={`${money(monthIncome, currency)} this month`}
              change={`${incomeChange >= 0 ? "+" : ""}${incomeChange.toFixed(1)}%`}
              positive={incomeChange >= 0}
              icon={<ArrowDownLeft size={18} />}
              tint="green"
            />
            <StatCard
              label="Total expenses"
              badgeLabel="OUTFLOW"
              value={money(expenses, currency)}
              secondaryLine={`${money(monthExpenses, currency)} this month`}
              change={`${expenseChange >= 0 ? "+" : ""}${expenseChange.toFixed(1)}%`}
              positive={expenseChange <= 0}
              icon={<ArrowUpRight size={18} />}
              tint="orange"
            />
          </div>

          <div className="stat-card glass-card accent-blue spendable-panoramic">
            <div className="spendable-head">
              <div>
                <div className="stat-label-group">
                  <span>Planned spendable</span>
                  <small className="stat-tag">ALLOCATED HEADROOM</small>
                </div>
                <div className="stat-value tabular-nums">{money(plannedSpendable, currency)}</div>
              </div>
              <div className="spendable-right">
                <span className="stat-icon blue"><Target size={18} /></span>
                <div className="spendable-meta">
                  <small>Savings goal reserve</small>
                  <strong className="tabular-nums">{money(dashboardSummary?.totalSavingsGoal ?? 0, currency)}</strong>
                </div>
              </div>
            </div>
            <div className="spendable-meter">
              <div className="stat-mini-bar">
                <div style={{ width: `${spendableProgress}%` }} />
              </div>
              <div className="spendable-foot">
                <span>
                  {income > 0
                    ? `${Math.round(spendableProgress)}% of income allocated after savings target`
                    : "Configure income & savings target to calculate spendable headroom"}
                </span>
                <span className={`guardrail-pill ${hasAlert ? "warn" : "ok"}`}>
                  {hasAlert ? (
                    <>
                      <ShieldAlert size={12} /> Guardrail active
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={12} /> Within guardrails
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mid Bento Charts Row */}
      <section className="dashboard-grid">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Cash flow</h3>
              <p>Monthly income vs outflow trajectory</p>
            </div>
            <div className="segmented-control" role="tablist" aria-label="Cash flow range">
              <button
                type="button"
                className={`segmented-btn ${cashflowRange === "6months" ? "active" : ""}`}
                onClick={() => setCashflowRange("6months")}
              >
                Last 6M
              </button>
              <button
                type="button"
                className={`segmented-btn ${cashflowRange === "thisYear" ? "active" : ""}`}
                onClick={() => setCashflowRange("thisYear")}
              >
                This year
              </button>
            </div>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-dot" style={{ backgroundColor: incomeColor }} /> Income
            </span>
            <span>
              <i className="legend-dot" style={{ backgroundColor: expenseColor }} /> Expenses
            </span>
          </div>
          <div className="chart-wrap">
            {monthlyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyChartData} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="themeIncomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={incomeColor} stopOpacity={0.3} />
                      <stop offset="100%" stopColor={incomeColor} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="themeExpenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={expenseColor} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={expenseColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: mutedColor, fontSize: 12 }} dy={8} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={54}
                    tickFormatter={(v: number) => compactMoney(v, currency)}
                    tick={{ fill: mutedColor, fontSize: 11 }}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => (
                      <ChartTooltipCard
                        active={active}
                        payload={payload}
                        label={String(label || "")}
                        valueFormatter={(val) => money(val, currency)}
                      />
                    )}
                  />
                  <Area
                    type="monotone"
                    dataKey="Income"
                    stroke={incomeColor}
                    strokeWidth={2.5}
                    fill="url(#themeIncomeFill)"
                    dot={{ r: 3, fill: incomeColor, strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: incomeColor }}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="Expenses"
                    stroke={expenseColor}
                    strokeWidth={2.2}
                    fill="url(#themeExpenseFill)"
                    dot={{ r: 2.5, fill: expenseColor, strokeWidth: 0 }}
                    activeDot={{ r: 4.5, fill: expenseColor }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyStateCard
                compact
                title="No cash flow activity yet"
                description="Add transactions to plot your monthly income vs expense trajectory."
              />
            )}
          </div>
        </div>

        <div className="panel spending-panel">
          <div className="panel-heading">
            <div>
              <h3>Spending breakdown</h3>
              <p>Category concentration this month</p>
            </div>
            <button className="dots-button" onClick={() => navigate("/analytics")} title="View analytics">
              <Ellipsis size={19} />
            </button>
          </div>
          {donutCategories.length > 0 ? (
            <div className="spending-split-layout">
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutCategories}
                      dataKey="percentage"
                      nameKey="category"
                      innerRadius="58%"
                      outerRadius="84%"
                      paddingAngle={4}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {donutCategories.map((c, idx) => (
                        <Cell key={c.category} fill={paletteColors[idx % paletteColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => (
                        <ChartTooltipCard
                          active={active}
                          payload={payload}
                          valueFormatter={(val) => `${val.toFixed(1)}%`}
                        />
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong className="tabular-nums">{money(donutTotal, currency)}</strong>
                  <span>This month</span>
                </div>
              </div>
              <div className="category-legend">
                {donutCategories.slice(0, 5).map((c, idx) => (
                  <div className="category-legend-row" key={c.category}>
                    <span>
                      <i style={{ background: paletteColors[idx % paletteColors.length] }} />
                      {c.category}
                    </span>
                    <div className="category-legend-values">
                      <small className="tabular-nums">{money(c.amount, currency)}</small>
                      <b className="tabular-nums">{Math.round(c.percentage)}%</b>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyStateCard
              compact
              title="No expenses this month"
              description="Expense categories will populate once expenses are recorded."
            />
          )}
        </div>
      </section>

      {/* Lower Operational Bento Row */}
      <section className="dashboard-grid lower-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent transactions</h3>
              <p>Latest verified ledger movements</p>
            </div>
            <Link to="/transactions" className="text-link">
              See all <ArrowUpRight size={14} />
            </Link>
          </div>
          {recentTransactions.length > 0 ? (
            <TransactionList items={recentTransactions} currency={currency} />
          ) : (
            <EmptyStateCard
              compact
              icon={<Receipt size={18} />}
              title="No transactions recorded yet"
              description="Start logging income or expenses to power real-time budgets and alerts."
              action={
                <button className="button button-soft" onClick={() => navigate("/transactions?new=1")}>
                  <Plus size={14} /> Add transaction
                </button>
              }
            />
          )}
        </div>

        <div className="panel goal-budget-stack">
          <div className="panel-heading">
            <div>
              <h3>Savings & budget overview</h3>
              <p>Active allocations and goal velocity</p>
            </div>
            <Link to="/budgets" className="text-link">
              Manage <ArrowUpRight size={14} />
            </Link>
          </div>

          <div
            className="goal-spotlight-card"
            onClick={() => navigate("/goals")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate("/goals");
              }
            }}
            role="button"
            tabIndex={0}
          >
            <div className="goal-spotlight-rings" aria-hidden="true">
              <span />
              <span />
            </div>
            <div className="goal-spotlight-top">
              <div className="goal-mini-icon"><Target size={18} /></div>
              <div className="goal-spotlight-meta">
                <small>FEATURED SAVINGS VAULT</small>
                <strong>{primaryGoal?.goalName || "Create a savings goal"}</strong>
              </div>
              <b className="goal-spotlight-pct tabular-nums">{primaryGoalPct}%</b>
            </div>
            <div className="goal-spotlight-sub tabular-nums">
              {primaryGoal
                ? `${money(primaryGoal.savedAmount, currency)} saved of ${money(primaryGoal.targetAmount, currency)}`
                : "Set a target to track milestone velocity"}
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${primaryGoalPct}%` }} />
            </div>
          </div>

          {budgets.length > 0 ? (
            <div className="budget-mini-list">
              {budgets.slice(0, 4).map((b) => {
                const isOver = b.overBudget ?? b.spent > b.monthlyLimit;
                const pct = b.percentageUsed ?? (b.monthlyLimit > 0 ? (b.spent / b.monthlyLimit) * 100 : 0);
                return (
                  <div className="budget-mini" key={b.id}>
                    <div className="budget-mini-head">
                      <span>{b.category}</span>
                      <b className="tabular-nums">
                        {money(b.spent, currency)} / {money(b.monthlyLimit, currency)} ({Math.round(pct)}%)
                      </b>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(pct, 100)}%`,
                          background: isOver ? activeTheme.tokens["--danger"] : activeTheme.tokens["--neon-blue"]
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyStateCard
              compact
              icon={<Wallet size={18} />}
              title="No budgets configured this month"
              description="Assign category caps to track real-time utilization."
              action={
                <button className="button button-soft" onClick={() => navigate("/budgets")}>
                  <Plus size={14} /> Create budget
                </button>
              }
            />
          )}
        </div>
      </section>
    </>
  );
}
