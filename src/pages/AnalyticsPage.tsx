import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownLeft, ArrowUpRight, BarChart3, Download, Sparkles, Target } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { ChartTooltipCard, EmptyStateCard, PageHeading, StatCard } from "../components/CyberUI";
import { extractApiError } from "../services/apiClient";
import { analyticsApi } from "../services/financeApi";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type { AnalyticsOverview, CategoryAnalytics, MonthlyTrendItem } from "../types";
import { iconFor } from "../utils/categories";
import { compactMoney, money } from "../utils/format";

export function AnalyticsPage() {
  const { currency } = useFinance();
  const { activeTheme } = useTheme();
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
    if (periodMode === "custom" && startDate && endDate && startDate > endDate) {
      setError("Start date cannot be after end date.");
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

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

  const incomeColor = activeTheme.tokens["--chart-income"];
  const expenseColor = activeTheme.tokens["--chart-expense"];
  const mutedColor = activeTheme.tokens["--text-muted"];
  const gridColor = activeTheme.tokens["--chart-grid"];
  const paletteColors = activeTheme.chartColors;

  const barData = useMemo(
    () =>
      monthlyTrends.map((m) => ({
        month: m.monthLabel,
        Income: m.income,
        Expenses: m.expenses
      })),
    [monthlyTrends]
  );

  const topCategory = categoriesList[0];

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · INTELLIGENCE`}
        title="Analytics"
        description="Comparative inflow performance, expense distribution, and period savings velocity."
        action={
          <div className="toolbar-right">
            <div className="segmented-control pill-mode" role="tablist" aria-label="Analytics period">
              {(
                [
                  ["currentMonth", "This month"],
                  ["thisYear", "This year"],
                  ["custom", "Custom"]
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={`segmented-btn ${periodMode === mode ? "active" : ""}`}
                  onClick={() => setPeriodMode(mode)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="button button-ghost" onClick={() => window.print()}>
              <Download size={16} /> Export report
            </button>
          </div>
        }
      />

      {periodMode === "custom" && (
        <div className="panel date-range-bar">
          <div className="inline-filters bare">
            <label className="inline-filter-field">
              <span>From date</span>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </label>
            <label className="inline-filter-field">
              <span>To date</span>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </label>
          </div>
        </div>
      )}

      {error && <div className="status-banner error">{error}</div>}

      <div className="stats-grid analytics-stats">
        <StatCard
          label="Income"
          badgeLabel="INFLOW"
          value={money(income, currency)}
          change={`${(overview?.incomeChangePercentage ?? 0) >= 0 ? "+" : ""}${(overview?.incomeChangePercentage ?? 0).toFixed(1)}%`}
          positive={(overview?.incomeChangePercentage ?? 0) >= 0}
          icon={<ArrowDownLeft size={19} />}
          tint="green"
          footnote="vs previous period"
        />
        <StatCard
          label="Expenses"
          badgeLabel="OUTFLOW"
          value={money(expenses, currency)}
          change={`${(overview?.expenseChangePercentage ?? 0) >= 0 ? "+" : ""}${(overview?.expenseChangePercentage ?? 0).toFixed(1)}%`}
          positive={(overview?.expenseChangePercentage ?? 0) <= 0}
          icon={<ArrowUpRight size={19} />}
          tint="orange"
          footnote="vs previous period"
        />
        <StatCard
          label="Savings rate"
          badgeLabel="EFFICIENCY"
          value={`${Math.round(savingsRate)}%`}
          change={`${(overview?.previousPeriodSavingsRate ?? 0).toFixed(1)}% prev`}
          positive={savingsRate >= 0}
          icon={<Target size={19} />}
          tint="purple"
          footnote="period savings"
          subProgress={Math.min(Math.max(Math.round(savingsRate), 0), 100)}
        />
        <StatCard
          label="Net cash flow"
          badgeLabel="NET DELTA"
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
            {overview && (
              <span className="notif-meta-pill">
                {overview.transactionCount} txn{overview.transactionCount === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <div className="chart-wrap tall-chart">
            {loading && barData.length === 0 ? (
              <div className="empty-state">Loading analytics...</div>
            ) : barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke={gridColor} strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: mutedColor, fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={56}
                    tickFormatter={(v: number) => compactMoney(v, currency)}
                    tick={{ fill: mutedColor, fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255, 255, 255, 0.03)" }}
                    content={({ active, payload, label }) => (
                      <ChartTooltipCard
                        active={active}
                        payload={payload}
                        label={String(label || "")}
                        valueFormatter={(val) => money(val, currency)}
                      />
                    )}
                  />
                  <Legend wrapperStyle={{ color: activeTheme.tokens["--silver-ice"], fontSize: 12 }} />
                  <Bar dataKey="Income" fill={incomeColor} radius={[6, 6, 0, 0]} maxBarSize={32} isAnimationActive={false} />
                  <Bar dataKey="Expenses" fill={expenseColor} radius={[6, 6, 0, 0]} maxBarSize={32} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyStateCard
                compact
                icon={<BarChart3 size={18} />}
                title="No chart data in selected range"
                description="Choose a broader date range or record income and expense transactions."
              />
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Expense categories</h3>
              <p>Ranked share of recorded spending</p>
            </div>
            {topCategory && (
              <span className="notif-meta-pill">Top: {topCategory.category}</span>
            )}
          </div>
          {categoriesList.length > 0 ? (
            <div className="analytics-category-list">
              {categoriesList.map((d, idx) => (
                <div className="analytics-category" key={d.category}>
                  <div className="analytics-category-head">
                    <span className="analytics-category-name">
                      <span className="analytics-cat-icon">{iconFor(d.category)}</span>
                      <span>{d.category}</span>
                    </span>
                    <div className="analytics-category-values">
                      <small className="tabular-nums">{d.percentage.toFixed(1)}%</small>
                      <b className="tabular-nums">{money(d.amount, currency)}</b>
                    </div>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.min(d.percentage, 100)}%`,
                        background: paletteColors[idx % paletteColors.length]
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyStateCard
              compact
              title="No expenses in period"
              description="Add expense transactions to inspect category spending shares."
            />
          )}
        </div>
      </div>

      <div className="panel recommendation glass-card">
        <div className="recommend-icon"><Sparkles size={20} /></div>
        <div>
          <strong>Period financial summary</strong>
          <p className="tabular-nums">
            {income > 0
              ? `Your savings rate for this period is ${savingsRate.toFixed(1)}% with ${money(netCashFlow, currency)} net cash flow${topCategory ? `, led by ${topCategory.category} (${topCategory.percentage.toFixed(1)}%)` : ""}.`
              : "Add transactions to unlock personalized period insights and savings velocity analysis."}
          </p>
        </div>
      </div>
    </>
  );
}
