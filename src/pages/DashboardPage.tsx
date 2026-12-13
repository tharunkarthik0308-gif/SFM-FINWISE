import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ellipsis,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2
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
import { MetallicBalanceCard, PageHeading, StatCard } from "../components/CyberUI";
import { analyticsApi } from "../services/financeApi";
import { useAuth } from "../store/AuthContext";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type { AnalyticsOverview, CategoryAnalytics, MonthlyTrendItem, Transaction } from "../types";
import { iconFor } from "../utils/categories";
import { money, shortDate } from "../utils/format";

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
  const gridColor = activeTheme.tokens["--border-grey"];
  const paletteColors = activeTheme.chartColors;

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
        : "Your financial overview is up to date!";

  const insightMessage = dashboardSummary?.validationWarning
    ? dashboardSummary.validationWarning
    : `Current month balance is ${money(monthBalance, currency)} with ${money(plannedSpendable, currency)} planned spendable.`;

  const spendableProgress =
    income > 0 ? Math.min(Math.max((plannedSpendable / income) * 100, 0), 100) : 0;

  const primaryGoal = goals[0];
  const primaryGoalPct = primaryGoal
    ? Math.min(Math.round((primaryGoal.savedAmount / primaryGoal.targetAmount) * 100), 100)
    : 0;

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · OVERVIEW`}
        title={`Good day, ${firstName}`}
        description="Real-time portfolio liquidity, cash flow telemetry, and guardrail monitoring."
        action={
          <div className="toolbar-actions">
            <button className="button button-ghost" onClick={() => navigate("/settings")}>
              Budget rules
            </button>
            <button className="button button-primary" onClick={() => navigate("/transactions?new=1")}>
              <Plus size={17} /> Add transaction
            </button>
          </div>
        }
      />

      <div className={`insight-banner ${hasAlert ? "is-alert" : ""}`}>
        <div className="insight-symbol">
          {hasAlert ? <ShieldAlert size={18} /> : <Sparkles size={18} />}
        </div>
        <div className="insight-copy">
          <strong>{insightTitle}</strong>
          <span>{loading && !dashboardSummary ? "Loading your latest financial metrics..." : insightMessage}</span>
        </div>
        <button onClick={() => navigate("/analytics")}>
          View insights <ArrowUpRight size={15} />
        </button>
      </div>

      {/* Asymmetric Command Bento Hero: Metallic Liquidity Vault + Telemetry Cluster */}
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

          <div className="stat-card accent-blue spendable-panoramic">
            <div className="spendable-head">
              <div>
                <div className="stat-label-group">
                  <span>Planned spendable</span>
                  <small className="stat-tag">ALLOCATED HEADROOM</small>
                </div>
                <div className="stat-value">{money(plannedSpendable, currency)}</div>
              </div>
              <div className="spendable-right">
                <span className="stat-icon blue"><Target size={18} /></span>
                <div className="spendable-meta">
                  <small>Savings goal reserve</small>
                  <strong>{money(dashboardSummary?.totalSavingsGoal ?? 0, currency)}</strong>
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
                <AreaChart data={monthlyChartData} margin={{ top: 12, right: 8, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="themeIncomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={incomeColor} stopOpacity={0.32} />
                      <stop offset="100%" stopColor={incomeColor} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="themeExpenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={expenseColor} stopOpacity={0.22} />
                      <stop offset="100%" stopColor={expenseColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: mutedColor, fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: mutedColor, fontSize: 11 }} />
                  <Tooltip
                    formatter={(v: number) => money(v, currency)}
                    contentStyle={{
                      backgroundColor: activeTheme.tokens["--surface-charcoal"],
                      border: `1px solid ${activeTheme.tokens["--border-grey"]}`,
                      borderRadius: 12,
                      fontSize: 12,
                      color: activeTheme.tokens["--silver-ice"]
                    }}
                    itemStyle={{ color: activeTheme.tokens["--silver-bright"] }}
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    stroke={incomeColor}
                    strokeWidth={2.5}
                    fill="url(#themeIncomeFill)"
                    dot={{ r: 3, fill: incomeColor, strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: incomeColor }}
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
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
              <div className="empty-state">Add transactions to visualize your monthly cash flow.</div>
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
                      isAnimationActive={false}
                    >
                      {donutCategories.map((c, idx) => (
                        <Cell key={c.category} fill={paletteColors[idx % paletteColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: number) => `${v}%`}
                      contentStyle={{
                        backgroundColor: activeTheme.tokens["--surface-charcoal"],
                        border: `1px solid ${activeTheme.tokens["--border-grey"]}`,
                        borderRadius: 12,
                        fontSize: 12,
                        color: activeTheme.tokens["--silver-ice"]
                      }}
                      itemStyle={{ color: activeTheme.tokens["--silver-bright"] }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{money(donutTotal, currency)}</strong>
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
            <div className="empty-state">No transactions yet. Add your first income or expense.</div>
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
              <b className="goal-spotlight-pct">{primaryGoalPct}%</b>
            </div>
            <div className="goal-spotlight-sub">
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
                return (
                  <div className="budget-mini" key={b.id}>
                    <div className="budget-mini-head">
                      <span>{b.category}</span>
                      <b>
                        {money(b.spent, currency)} / {money(b.monthlyLimit, currency)}
                      </b>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(b.percentageUsed ?? 0, 100)}%`,
                          background: isOver ? activeTheme.tokens["--danger"] : activeTheme.tokens["--neon-blue"]
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state compact-empty">No budgets configured for this month yet.</div>
          )}
        </div>
      </section>
    </>
  );
}
