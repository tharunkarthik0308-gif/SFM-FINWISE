import { useState, type FormEvent } from "react";
import { Goal, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { Modal, PageHeading } from "../components/CyberUI";
import { extractApiError } from "../services/apiClient";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type { Goal as GoalItem, GoalContribution, GoalStatus } from "../types";
import { money, shortDate } from "../utils/format";

export function GoalsPage() {
  const {
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    fetchContributions,
    addContribution,
    updateContribution,
    deleteContribution,
    currency
  } = useFinance();
  const { activeTheme } = useTheme();

  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalItem | null>(null);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [date, setDate] = useState("2027-06-30");
  const [goalStatus, setGoalStatus] = useState<GoalStatus>("ACTIVE");

  const [contributeGoalId, setContributeGoalId] = useState<number | null>(null);
  const [editingContribution, setEditingContribution] = useState<GoalContribution | null>(null);
  const [amount, setAmount] = useState("");
  const [contribDate, setContribDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [contribDesc, setContribDesc] = useState("");

  const [historyGoalId, setHistoryGoalId] = useState<number | null>(null);
  const [contributions, setContributions] = useState<GoalContribution[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [deletingGoalId, setDeletingGoalId] = useState<number | null>(null);
  const [deletingContributionId, setDeletingContributionId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  const contributeGoal = goals.find((g) => g.id === contributeGoalId) ?? null;
  const historyGoal = goals.find((g) => g.id === historyGoalId) ?? null;

  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = goals.reduce((s, g) => s + g.savedAmount, 0);
  const totalPct = totalTarget ? Math.min((totalSaved / totalTarget) * 100, 100) : 0;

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

  function openAddContribution(g: GoalItem) {
    setEditingContribution(null);
    setContributeGoalId(g.id);
    setAmount("");
    setContribDate(new Date().toISOString().slice(0, 10));
    setContribDesc("");
    setModalError(null);
  }

  function openEditContribution(goalId: number, c: GoalContribution) {
    setEditingContribution(c);
    setContributeGoalId(goalId);
    setAmount(String(c.amount));
    setContribDate(c.contributionDate || new Date().toISOString().slice(0, 10));
    setContribDesc(c.description || "");
    setModalError(null);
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
    if (deletingGoalId === id) return;
    setError(null);
    setDeletingGoalId(id);
    try {
      await deleteGoal(id);
    } catch (err) {
      setError(extractApiError(err, "Failed to delete goal."));
    } finally {
      setDeletingGoalId(null);
    }
  }

  async function handleContributionSubmit(e: FormEvent) {
    e.preventDefault();
    if (!contributeGoal) return;
    setModalError(null);
    setSubmitting(true);
    try {
      const payload = {
        amount: Number(amount),
        contributionDate: contribDate || undefined,
        description: contribDesc.trim() || undefined
      };
      if (editingContribution) {
        await updateContribution(contributeGoal.id, editingContribution.id, payload);
        if (historyGoalId === contributeGoal.id) {
          const refreshed = await fetchContributions(contributeGoal.id);
          setContributions(refreshed);
        }
      } else {
        await addContribution(contributeGoal.id, payload);
      }
      setContributeGoalId(null);
      setEditingContribution(null);
    } catch (err) {
      setModalError(extractApiError(err, "Failed to save contribution."));
    } finally {
      setSubmitting(false);
    }
  }

  async function openHistory(g: GoalItem) {
    setHistoryGoalId(g.id);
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
    if (deletingContributionId === contributionId) return;
    setModalError(null);
    setDeletingContributionId(contributionId);
    try {
      await deleteContribution(goalId, contributionId);
      const updated = await fetchContributions(goalId);
      setContributions(updated);
    } catch (err) {
      setModalError(extractApiError(err, "Failed to remove contribution."));
    } finally {
      setDeletingContributionId(null);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · SAVINGS VAULT`}
        title="Savings goals"
        description="Accumulate milestone reserves with verified contribution history and completion tracking."
        action={
          <button className="button button-primary" onClick={openNewGoal}>
            <Plus size={17} /> New goal
          </button>
        }
      />
      {error && <div className="status-banner error">{error}</div>}

      <div className="goal-hero">
        <div className="goal-hero-copy">
          <div className="eyebrow">CAPITAL RESERVES · {Math.round(totalPct)}% FUNDED</div>
          <h2>Every contribution accelerates your milestone.</h2>
          <p>
            You have allocated {money(totalSaved, currency)} across {goals.length} vault
            {goals.length === 1 ? "" : "s"}.
          </p>
          <div className="goal-total">
            <strong>{money(totalSaved, currency)}</strong>
            <span>of {money(totalTarget, currency)} total target</span>
          </div>
          <div className="hero-progress">
            <div style={{ width: `${totalPct}%` }} />
          </div>
        </div>
        <div className="goal-hero-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-coin"><Target size={42} /></div>
        </div>
      </div>

      <div className="section-title">
        <div>
          <h3>Your goals</h3>
          <p>Milestone completion calculated directly from persisted contributions</p>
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
                    <button
                      className="dots-button"
                      title="Delete goal"
                      disabled={deletingGoalId === g.id}
                      onClick={() => handleDeleteGoal(g.id)}
                    >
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
                      onClick={() => openAddContribution(g)}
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
        <Modal
          title={editingGoal ? "Edit savings goal" : "Create savings goal"}
          subtitle="Define target capital and completion horizon."
          onClose={() => setShowGoalModal(false)}
        >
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
        <Modal
          title={
            editingContribution
              ? `Edit contribution · ${contributeGoal.goalName}`
              : `Add to ${contributeGoal.goalName}`
          }
          subtitle="Contribution updates goal completion status automatically."
          onClose={() => {
            setContributeGoalId(null);
            setEditingContribution(null);
          }}
        >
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
              <button
                type="button"
                className="button button-ghost"
                onClick={() => {
                  setContributeGoalId(null);
                  setEditingContribution(null);
                }}
              >
                Cancel
              </button>
              <button className="button button-primary" disabled={submitting} type="submit">
                {submitting ? "Saving..." : editingContribution ? "Save changes" : "Add contribution"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {historyGoal && !contributeGoal && (
        <Modal
          title={`Contributions · ${historyGoal.goalName}`}
          subtitle={`${money(historyGoal.savedAmount, currency)} saved of ${money(historyGoal.targetAmount, currency)} (${historyGoal.status || "ACTIVE"})`}
          onClose={() => setHistoryGoalId(null)}
        >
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
                    <div className="table-actions">
                      <button
                        title="Edit contribution"
                        onClick={() => openEditContribution(historyGoal.id, c)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="row-delete"
                        title="Delete contribution"
                        disabled={deletingContributionId === c.id}
                        onClick={() => handleDeleteContribution(historyGoal.id, c.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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
