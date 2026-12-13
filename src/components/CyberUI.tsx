import { useEffect, useId, type ReactNode } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";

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
      <div>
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
  return (
    <div className="hero-vault-card metallic-balance">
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
            <svg width="30" height="22" viewBox="0 0 30 22" fill="none">
              <rect x="0.75" y="0.75" width="28.5" height="20.5" rx="4.25" stroke="currentColor" strokeWidth="1.2" />
              <line x1="0.75" y1="7.5" x2="29.25" y2="7.5" stroke="currentColor" strokeWidth="1" />
              <line x1="0.75" y1="14.5" x2="29.25" y2="14.5" stroke="currentColor" strokeWidth="1" />
              <line x1="10.5" y1="0.75" x2="10.5" y2="21.25" stroke="currentColor" strokeWidth="1" />
              <line x1="19.5" y1="0.75" x2="19.5" y2="21.25" stroke="currentColor" strokeWidth="1" />
            </svg>
          </span>
          <span className="hero-vault-tag">TOTAL BALANCE · NET LIQUIDITY</span>
        </div>
        <span className="hero-currency-badge">{currency}</span>
      </div>

      <div className="hero-vault-balance">
        <div className="hero-vault-amount">{balanceFormatted}</div>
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
          <strong>{monthNetFormatted}</strong>
        </div>
        <div>
          <span>Budgets</span>
          <strong>{activeBudgets} active</strong>
        </div>
        <div>
          <span>Goals</span>
          <strong>{activeGoals} active</strong>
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
    <div className={`stat-card${featured ? " metallic-balance" : ` accent-${tint}`}`}>
      <div className="stat-top">
        <div className="stat-label-group">
          <span>{label}</span>
          {badgeLabel && <small className="stat-tag">{badgeLabel}</small>}
        </div>
        <span className={`stat-icon ${tint}`}>{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      {secondaryLine && <div className="stat-secondary-line">{secondaryLine}</div>}
      {typeof subProgress === "number" && (
        <div className="stat-mini-bar">
          <div style={{ width: `${Math.min(Math.max(subProgress, 0), 100)}%` }} />
        </div>
      )}
      <div className="stat-foot">
        <span className={`change ${positive ? "positive" : "negative"}`}>
          {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {change}
        </span>
        <span>{footnote}</span>
      </div>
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
