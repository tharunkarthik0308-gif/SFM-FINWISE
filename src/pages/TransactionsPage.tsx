import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Layers,
  Pencil,
  Plus,
  Receipt,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2
} from "lucide-react";
import { EmptyStateCard, Modal, PageHeading } from "../components/CyberUI";
import { extractApiError } from "../services/apiClient";
import { transactionApi } from "../services/financeApi";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type {
  CategorizeResponse,
  PagedResponse,
  Transaction,
  TransactionSummary,
  TransactionType
} from "../types";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, iconFor } from "../utils/categories";
import { money, shortDate } from "../utils/format";

function formatDateGroupLabel(dateStr: string): string {
  if (!dateStr) return "Recent";
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);
  if (dateStr === todayStr) return "Today";
  if (dateStr === yesterdayStr) return "Yesterday";
  return shortDate(dateStr);
}

export function TransactionsPage() {
  const { addTransaction, updateTransaction, deleteTransaction, currency } = useFinance();
  const { activeTheme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();

  const [pagedData, setPagedData] = useState<PagedResponse<Transaction> | null>(null);
  const [summary, setSummary] = useState<TransactionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(() => searchParams.get("search") || "");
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
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<CategorizeResponse | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadTransactions = useCallback(async () => {
    if (startDateFilter && endDateFilter && startDateFilter > endDateFilter) {
      setError("Start date cannot be after end date.");
      setLoading(false);
      return;
    }

    const reqId = ++requestSeqRef.current;
    setLoading(true);
    setError(null);
    try {
      const queryParams = {
        search: debouncedSearch.trim() || undefined,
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
      if (reqId !== requestSeqRef.current) return;
      setPagedData(pageResp);
      setSummary(sumResp);
    } catch (err) {
      if (reqId !== requestSeqRef.current) return;
      setError(extractApiError(err, "Failed to load transactions."));
    } finally {
      if (reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, typeFilter, categoryFilter, startDateFilter, endDateFilter, page]);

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
    if (deletingId === id) return;
    setError(null);
    setDeletingId(id);
    try {
      await deleteTransaction(id);
      await loadTransactions();
    } catch (err) {
      setError(extractApiError(err, "Failed to delete transaction."));
    } finally {
      setDeletingId(null);
    }
  }

  const rows = pagedData?.content ?? [];
  const totalElements = pagedData?.totalElements ?? 0;
  const totalPages = Math.max(pagedData?.totalPages ?? 1, 1);
  const activeFilterCount = [categoryFilter, startDateFilter, endDateFilter].filter(Boolean).length;

  const groupedRows = useMemo(() => {
    const groups: Array<{ date: string; label: string; items: Transaction[] }> = [];
    for (const row of rows) {
      const key = row.transactionDate || "";
      const last = groups[groups.length - 1];
      if (last && last.date === key) {
        last.items.push(row);
      } else {
        groups.push({ date: key, label: formatDateGroupLabel(key), items: [row] });
      }
    }
    return groups;
  }, [rows]);

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · LEDGER`}
        title="Transactions"
        description="Search, audit, and auto-categorize every inflow and expense record."
        action={
          <button className="button button-primary" onClick={openNew}>
            <Plus size={17} /> Add transaction
          </button>
        }
      />
      {error && <div className="status-banner error">{error}</div>}

      <div className="transaction-summary">
        <div className="tx-sum-tile glass-card">
          <div className="tx-sum-icon blue"><Layers size={17} /></div>
          <div>
            <span>Filtered ledger count</span>
            <strong className="tabular-nums">{summary?.totalTransactions ?? 0}</strong>
          </div>
        </div>
        <div className="tx-sum-tile glass-card">
          <div className="tx-sum-icon green"><ArrowDownLeft size={17} /></div>
          <div>
            <span>Filtered inflow</span>
            <strong className="green-text tabular-nums">{money(summary?.totalIncome ?? 0, currency)}</strong>
          </div>
        </div>
        <div className="tx-sum-tile glass-card">
          <div className="tx-sum-icon orange"><ArrowUpRight size={17} /></div>
          <div>
            <span>Filtered outflow</span>
            <strong className="red-text tabular-nums">{money(summary?.totalExpenses ?? 0, currency)}</strong>
          </div>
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
              aria-label="Search transactions"
            />
          </div>
          <div className="toolbar-right">
            <div className="segmented-control pill-mode" role="tablist" aria-label="Transaction type filter">
              {(
                [
                  ["ALL", "All"],
                  ["INCOME", "Income"],
                  ["EXPENSE", "Expenses"]
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`segmented-btn ${typeFilter === value ? "active" : ""}`}
                  onClick={() => {
                    setTypeFilter(value);
                    setPage(0);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`filter-button ${showFilters || activeFilterCount > 0 ? "active" : ""}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={15} /> Filters
              {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="inline-filters">
            <label className="inline-filter-field">
              <span>Category</span>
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
            </label>
            <label className="inline-filter-field">
              <span>From</span>
              <input
                type="date"
                value={startDateFilter}
                onChange={(e) => {
                  setStartDateFilter(e.target.value);
                  setPage(0);
                }}
                aria-label="Start date"
              />
            </label>
            <label className="inline-filter-field">
              <span>To</span>
              <input
                type="date"
                value={endDateFilter}
                onChange={(e) => {
                  setEndDateFilter(e.target.value);
                  setPage(0);
                }}
                aria-label="End date"
              />
            </label>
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
              Reset filters
            </button>
          </div>
        )}

        <div className="table-scroll desktop-table-wrap">
          <table>
            <thead>
              <tr>
                <th>TRANSACTION</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>TYPE</th>
                <th className="align-right">AMOUNT</th>
                <th className="align-right">ACTIONS</th>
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
                      <div className="table-tx-title">
                        <strong>{t.title}</strong>
                        {t.description && <small>{t.description}</small>}
                      </div>
                    </div>
                  </td>
                  <td><span className="category-pill">{t.category}</span></td>
                  <td className="muted-cell">{shortDate(t.transactionDate)}</td>
                  <td>
                    <span className={`type-pill ${t.type === "INCOME" ? "type-income" : "type-expense"}`}>
                      {t.type === "INCOME" ? "Income" : "Expense"}
                    </span>
                  </td>
                  <td className={`align-right table-amount tabular-nums ${t.type === "INCOME" ? "green-text" : "red-text"}`}>
                    {t.type === "INCOME" ? "+" : "−"}
                    {money(t.amount, currency)}
                  </td>
                  <td>
                    <div className="table-actions">
                      <button type="button" onClick={() => openEdit(t)} title="Edit transaction">
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === t.id}
                        onClick={() => handleDelete(t.id)}
                        title="Delete transaction"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile iOS Date-Grouped Feed */}
        <div className="mobile-tx-cards">
          {groupedRows.map((group) => (
            <div className="mobile-tx-group" key={group.date || group.label}>
              <div className="mobile-tx-group-label">{group.label}</div>
              <div className="mobile-tx-group-items">
                {group.items.map((t) => (
                  <div className="mobile-tx-card" key={t.id}>
                    <div className={`transaction-icon ${t.type === "INCOME" ? "income-bg" : "expense-bg"}`}>
                      {iconFor(t.category)}
                    </div>
                    <div className="mobile-tx-body">
                      <strong>{t.title}</strong>
                      <span>{t.category}</span>
                      {t.description && <small>{t.description}</small>}
                    </div>
                    <div className="mobile-tx-right">
                      <b className={`tabular-nums ${t.type === "INCOME" ? "green-text" : "red-text"}`}>
                        {t.type === "INCOME" ? "+" : "−"}
                        {money(t.amount, currency)}
                      </b>
                      <div className="table-actions">
                        <button type="button" onClick={() => openEdit(t)} title="Edit"><Pencil size={14} /></button>
                        <button type="button" disabled={deletingId === t.id} onClick={() => handleDelete(t.id)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {loading && rows.length === 0 && <div className="empty-state">Loading transactions...</div>}
        {!loading && rows.length === 0 && (
          <EmptyStateCard
            icon={<Receipt size={18} />}
            title="No matching transactions"
            description="Adjust your search filters or record a new ledger entry."
            action={
              <button className="button button-soft" onClick={openNew}>
                <Plus size={14} /> Add transaction
              </button>
            }
          />
        )}

        <div className="table-footer">
          <span>
            Showing <b>{rows.length}</b> of <b>{totalElements}</b> transactions (Page {page + 1} of {totalPages})
          </span>
          <span className="pagination-controls">
            <button
              type="button"
              aria-label="Previous page"
              disabled={pagedData?.first ?? true}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={15} />
            </button>
            <button type="button" className="current-page" aria-current="page">
              {page + 1}
            </button>
            <button
              type="button"
              aria-label="Next page"
              disabled={pagedData?.last ?? true}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight size={15} />
            </button>
          </span>
        </div>
      </div>

      {showForm && (
        <Modal
          title={editing ? "Edit transaction" : "Add transaction"}
          subtitle="Record verified inflow or expense details into your PostgreSQL ledger."
          onClose={() => setShowForm(false)}
        >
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
