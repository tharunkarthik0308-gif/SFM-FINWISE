import { useEffect, useId, useState, type ReactNode } from "react";
import { Eye, EyeOff, Inbox, TrendingDown, TrendingUp } from "lucide-react";

export function CyberBrand({
  compact = false,
  subtitle = "WEALTH COMMAND OS"
}: {
  compact?: boolean;
  subtitle?: string;
}) {
  return (
    <div className={`brand${compact ? " brand-compact" : ""}`}>
      <div className="brand-mark" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M3.5 16.5L9.5 10.5L13.5 14.5L20.5 6.5"
            stroke="var(--neon-blue)"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 6.5H20.5V11.5"
            stroke="var(--silver-bright)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="brand-wordmark">
        <span className="brand-title">
          SFM <span className="brand-light">FinWise</span>
        </span>
        {!compact && <span className="brand-subtitle">{subtitle}</span>}
      </div>
    </div>
  );
}

export function PageHeading({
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
      <div className="page-heading-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          {eyebrow || "FINANCIAL COMMAND CENTER"}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="page-heading-actions">{action}</div>}
    </div>
  );
}

export function MetallicBalanceCard({
  balanceFormatted,
  currency,
  change,
  positive,
  monthNetFormatted,
  activeBudgets,
  activeGoals
}: {
  balanceFormatted: string;
  currency: string;
  change: string;
  positive: boolean;
  monthNetFormatted: string;
  activeBudgets: number;
  activeGoals: number;
}) {
  const [hidden, setHidden] = useState(false);

  return (
    <div className="hero-vault-card metallic-balance">
      <div className="hero-vault-wave" aria-hidden="true">
        <svg viewBox="0 0 420 220" preserveAspectRatio="none" fill="none">
          <path
            d="M-20 190 C95 165, 195 105, 440 35 L440 240 L-20 240 Z"
            fill="url(#heroWaveFill)"
          />
          <path
            d="M-20 190 C95 165, 195 105, 440 35"
            stroke="var(--hero-wave-glow)"
            strokeWidth="2"
          />
          <defs>
            <linearGradient id="heroWaveFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--hero-wave-glow)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--hero-wave-glow)" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="hero-vault-arcs" aria-hidden="true">
        <svg viewBox="0 0 260 180" fill="none">
          <circle cx="220" cy="30" r="88" stroke="currentColor" strokeWidth="1" />
          <circle cx="220" cy="30" r="126" stroke="currentColor" strokeWidth="1" />
          <circle cx="220" cy="30" r="164" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="hero-vault-top">
        <div className="hero-vault-chip-row">
          <span className="hero-chip-svg" aria-hidden="true">
            <svg width="28" height="20" viewBox="0 0 30 22" fill="none">
              <rect x="0.75" y="0.75" width="28.5" height="20.5" rx="4.25" stroke="currentColor" strokeWidth="1.2" />
              <line x1="0.75" y1="7.5" x2="29.25" y2="7.5" stroke="currentColor" strokeWidth="1" />
              <line x1="0.75" y1="14.5" x2="29.25" y2="14.5" stroke="currentColor" strokeWidth="1" />
              <line x1="10.5" y1="0.75" x2="10.5" y2="21.25" stroke="currentColor" strokeWidth="1" />
              <line x1="19.5" y1="0.75" x2="19.5" y2="21.25" stroke="currentColor" strokeWidth="1" />
            </svg>
          </span>
          <span className="hero-vault-tag">TOTAL BALANCE · NET LIQUIDITY</span>
        </div>
        <div className="hero-vault-top-right">
          <span className="hero-currency-badge">{currency}</span>
          <button
            type="button"
            className="hero-eye-btn"
            aria-label={hidden ? "Show balance" : "Hide balance"}
            onClick={() => setHidden((prev) => !prev)}
            title={hidden ? "Show balance" : "Hide balance"}
          >
            {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </div>

      <div className="hero-vault-balance">
        <div className="hero-vault-amount tabular-nums">{hidden ? "••••••" : balanceFormatted}</div>
        <div className="hero-vault-delta">
          <span className={`hero-delta-pill ${positive ? "pos" : "neg"}`}>
            {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {change}
          </span>
          <span>vs previous month</span>
        </div>
      </div>

      <div className="hero-vault-dock">
        <div>
          <span>Month net</span>
          <strong className="tabular-nums">{hidden ? "••••" : monthNetFormatted}</strong>
        </div>
        <div>
          <span>Budgets</span>
          <strong className="tabular-nums">{activeBudgets} active</strong>
        </div>
        <div>
          <span>Goals</span>
          <strong className="tabular-nums">{activeGoals} active</strong>
        </div>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  change,
  positive,
  icon,
  tint,
  featured = false,
  footnote = "vs last month",
  badgeLabel,
  subProgress,
  secondaryLine
}: {
  label: string;
  value: string;
  change: string;
  positive?: boolean;
  icon: ReactNode;
  tint: string;
  featured?: boolean;
  footnote?: string;
  badgeLabel?: string;
  subProgress?: number;
  secondaryLine?: string;
}) {
  return (
    <div className={`stat-card glass-card${featured ? " metallic-balance" : ` accent-${tint}`}`}>
      <div className="stat-top">
        <div className="stat-label-group">
          <span>{label}</span>
          {badgeLabel && <small className="stat-tag">{badgeLabel}</small>}
        </div>
        <span className={`stat-icon ${tint}`}>{icon}</span>
      </div>
      <div className="stat-value tabular-nums">{value}</div>
      {secondaryLine && <div className="stat-secondary-line tabular-nums">{secondaryLine}</div>}
      {typeof subProgress === "number" && (
        <div className="stat-mini-bar">
          <div style={{ width: `${Math.min(Math.max(subProgress, 0), 100)}%` }} />
        </div>
      )}
      <div className="stat-foot">
        <span className={`change tabular-nums ${positive ? "positive" : "negative"}`}>
          {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {change}
        </span>
        <span>{footnote}</span>
      </div>
    </div>
  );
}

export interface ChartTooltipPayloadItem {
  name?: string | number;
  value?: unknown;
  color?: string;
  dataKey?: string | number;
}

export function ChartTooltipCard({
  active,
  payload,
  label,
  valueFormatter
}: {
  active?: boolean;
  payload?: ReadonlyArray<ChartTooltipPayloadItem>;
  label?: string;
  valueFormatter: (val: number, name?: string) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="chart-tooltip-card">
      {label && <div className="chart-tooltip-title">{label}</div>}
      <div className="chart-tooltip-rows">
        {payload.map((entry, idx) => {
          const numeric = typeof entry.value === "number" ? entry.value : Number(entry.value ?? 0);
          const entryName = entry.name != null ? String(entry.name) : entry.dataKey != null ? String(entry.dataKey) : "";
          return (
            <div className="chart-tooltip-row" key={`${entryName || idx}`}>
              <span>
                <i style={{ backgroundColor: entry.color || "var(--neon-blue)" }} />
                {entryName}
              </span>
              <strong className="tabular-nums">{valueFormatter(numeric, entryName)}</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EmptyStateCard({
  icon,
  title,
  description,
  action,
  compact = false
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`empty-state-block${compact ? " compact" : ""}`}>
      <div className="empty-state-icon" aria-hidden="true">
        {icon || <Inbox size={18} />}
      </div>
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

export function Modal({
  title,
  subtitle,
  children,
  onClose
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const titleId = useId();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-sheet-grabber" aria-hidden="true" />
        <div className="modal-head">
          <div>
            <h3 id={titleId}>{title}</h3>
            {subtitle && <p className="modal-sub">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function AmbientBackdrop() {
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <span className="ambient-orb orb-1" />
      <span className="ambient-orb orb-2" />
      <span className="ambient-orb orb-3" />
      <span className="ambient-orb orb-4" />
    </div>
  );
}
