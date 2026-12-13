import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, Wallet } from "lucide-react";
import { EmptyStateCard, Modal, PageHeading } from "../components/CyberUI";
import { extractApiError } from "../services/apiClient";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type { Budget } from "../types";
import { EXPENSE_CATEGORIES, iconFor } from "../utils/categories";
import { money } from "../utils/format";

export function BudgetsPage() {
  const { budgets, refreshBudgets, addBudget, updateBudget, deleteBudget, currency } = useFinance();
  const { activeTheme } = useTheme();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [limit, setLimit] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    void refreshBudgets(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear, refreshBudgets]);

  const total = budgets.reduce((s, b) => s + b.monthlyLimit, 0);
  const spent = budgets.reduce((s, b) => s + b.spent, 0);
  const remainingTotal = total - spent;
  const rawPct = total > 0 ? Math.round((spent / total) * 100) : 0;
  const utilizationPct = total > 0 ? Math.min(rawPct, 100) : 0;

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
    if (deletingId === id) return;
    setError(null);
    setDeletingId(id);
    try {
      await deleteBudget(id);
    } catch (err) {
      setError(extractApiError(err, "Failed to delete budget."));
    } finally {
      setDeletingId(null);
    }
  }

  const monthLabel = new Date(selectedYear, selectedMonth - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });

  const ringRadius = 31;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - utilizationPct / 100);

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · ALLOCATION`}
        title="Budgets"
        description="Dynamic category envelopes calibrated directly from PostgreSQL expense transactions."
        action={
          <button className="button button-primary" onClick={openCreate}>
            <Plus size={17} /> Create budget
          </button>
        }
      />
      {error && <div className="status-banner error">{error}</div>}

      <div className="panel budget-overview">
        <div className="budget-overview-metric">
          <span>Total monthly limit</span>
          <strong className="tabular-nums">{money(total, currency)}</strong>
          <small>{budgets.length} active category cap{budgets.length === 1 ? "" : "s"}</small>
        </div>
        <div className="budget-overview-metric">
          <span>Actual spent</span>
          <strong className="tabular-nums">{money(spent, currency)}</strong>
          <small>Expense outflow only</small>
        </div>
        <div className="budget-overview-metric">
          <span>Remaining headroom</span>
          <strong className={`tabular-nums ${remainingTotal >= 0 ? "green-text" : "red-text"}`}>
            {money(remainingTotal, currency)}
          </strong>
          <small>{remainingTotal >= 0 ? "Available in cycle" : "Over allocated limit"}</small>
        </div>
        <div className="budget-overview-progress">
          <div className="budget-ring-wrap">
            <svg width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
              <circle
                cx="38"
                cy="38"
                r={ringRadius}
                stroke={activeTheme.tokens["--ring-track"]}
                strokeWidth="7"
                fill="none"
              />
              <circle
                cx="38"
                cy="38"
                r={ringRadius}
                stroke={spent > total && total > 0 ? activeTheme.tokens["--danger"] : activeTheme.tokens["--neon-blue"]}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringDashOffset}
                transform="rotate(-90 38 38)"
              />
            </svg>
            <b className="tabular-nums">{rawPct}%</b>
          </div>
          <div>
            <small>{rawPct}% monthly utilization</small>
            <div className="progress-track large">
              <div
                className="progress-fill"
                style={{
                  width: `${utilizationPct}%`,
                  background: spent > total && total > 0 ? activeTheme.tokens["--danger"] : activeTheme.tokens["--neon-blue"]
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="section-title">
        <div>
          <h3>Category budgets</h3>
          <p>{monthLabel}</p>
        </div>
        <div className="toolbar-right">
          <select
            aria-label="Select month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
              <option key={m} value={m}>
                {new Date(2026, m - 1, 1).toLocaleDateString("en-IN", { month: "short" })}
              </option>
            ))}
          </select>
          <select
            aria-label="Select year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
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
            const isNear = !isOver && pct >= 85;

            return (
              <div className={`panel budget-card ${isOver ? "is-over" : ""}`} key={b.id}>
                <div className="budget-card-top">
                  <div className="budget-card-icon">{iconFor(b.category)}</div>
                  <span className={`budget-status ${isOver ? "over" : isNear ? "near" : ""}`}>
                    {isOver ? "Over budget" : isNear ? "Near limit" : "On track"}
                  </span>
                  <div className="card-icon-actions">
                    <button type="button" className="dots-button" title="Edit budget" onClick={() => openEdit(b)}>
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="dots-button"
                      title="Delete budget"
                      disabled={deletingId === b.id}
                      onClick={() => handleDelete(b.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <h3>{b.category}</h3>
                <div className="budget-numbers">
                  <strong className="tabular-nums">{money(b.spent, currency)}</strong>
                  <span className="tabular-nums">of {money(b.monthlyLimit, currency)}</span>
                </div>
                <div className="progress-track large">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(pct, 100)}%`,
                      background: isOver
                        ? activeTheme.tokens["--danger"]
                        : isNear
                          ? activeTheme.tokens["--warning"]
                          : activeTheme.tokens["--neon-blue"]
                    }}
                  />
                </div>
                <div className="budget-card-foot">
                  <span className="tabular-nums">{Math.round(pct)}% utilized</span>
                  <b className={`tabular-nums ${remaining < 0 ? "red-text" : ""}`}>
                    {remaining < 0
                      ? `${money(Math.abs(remaining), currency)} over`
                      : `${money(remaining, currency)} left`}
                  </b>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="panel">
          <EmptyStateCard
            icon={<Wallet size={20} />}
            title={`No budgets for ${monthLabel}`}
            description="Create a monthly category spending cap to monitor expenses against limits in real time."
            action={
              <button className="button button-primary small-button" onClick={openCreate}>
                <Plus size={14} /> Create first budget
              </button>
            }
          />
        </div>
      )}

      {show && (
        <Modal
          title={editing ? "Edit budget" : "Create budget"}
          subtitle={`Set monthly expense envelope ceiling for ${monthLabel}.`}
          onClose={() => setShow(false)}
        >
          {formError && <div className="status-banner error">{formError}</div>}
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="full-field">
              Category
              <select value={category} disabled={Boolean(editing)} onChange={(e) => setCategory(e.target.value)}>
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
