import { useState } from "react";
import { Bell, Check, Target, Zap } from "lucide-react";
import { EmptyStateCard, PageHeading } from "../components/CyberUI";
import { extractApiError } from "../services/apiClient";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import type { NotificationType } from "../types";
import { formatDateTime, money } from "../utils/format";

function notificationStyle(type: NotificationType) {
  if (type === "SPENDING_WARNING" || type === "BUDGET_WARNING" || type === "BUDGET_EXCEEDED") {
    return { icon: <Zap size={18} />, color: "orange", label: "Threshold Alert" };
  }
  if (type === "SAVINGS_FLOOR_ALERT" || type === "GOAL_PROGRESS") {
    return { icon: <Target size={18} />, color: "purple", label: "Savings Guardrail" };
  }
  return { icon: <Bell size={18} />, color: "blue", label: "System Signal" };
}

export function NotificationsPage() {
  const { notifications, unreadCount, currency, markNotificationRead, markAllNotificationsRead } = useFinance();
  const { activeTheme } = useTheme();
  const [filter, setFilter] = useState<"ALL" | "UNREAD">("ALL");
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleMarkRead(id: number) {
    if (markingId === id) return;
    setError(null);
    setMarkingId(id);
    try {
      await markNotificationRead(id);
    } catch (err) {
      setError(extractApiError(err, "Failed to mark notification as read."));
    } finally {
      setMarkingId(null);
    }
  }

  async function handleMarkAll() {
    if (markingAll) return;
    setError(null);
    setMarkingAll(true);
    try {
      await markAllNotificationsRead();
    } catch (err) {
      setError(extractApiError(err, "Failed to mark all notifications as read."));
    } finally {
      setMarkingAll(false);
    }
  }

  const visibleNotifications =
    filter === "UNREAD" ? notifications.filter((n) => !n.read) : notifications;

  return (
    <>
      <PageHeading
        eyebrow={`${activeTheme.name.toUpperCase()} · ALERT CENTER`}
        title="Notifications"
        description="Real-time spending threshold warnings and savings-floor alerts persisted in PostgreSQL."
        action={
          <div className="toolbar-actions">
            <div className="segmented-control" role="tablist" aria-label="Filter notifications">
              <button
                type="button"
                className={`segmented-btn ${filter === "ALL" ? "active" : ""}`}
                onClick={() => setFilter("ALL")}
              >
                All ({notifications.length})
              </button>
              <button
                type="button"
                className={`segmented-btn ${filter === "UNREAD" ? "active" : ""}`}
                onClick={() => setFilter("UNREAD")}
              >
                Unread ({unreadCount})
              </button>
            </div>
            <button
              type="button"
              className="button button-ghost"
              disabled={unreadCount === 0 || markingAll}
              onClick={handleMarkAll}
            >
              <Check size={16} /> {markingAll ? "Updating..." : "Mark all as read"}
            </button>
          </div>
        }
      />

      {error && <div className="status-banner error">{error}</div>}

      <div className="panel notification-panel">
        <div className="notification-panel-head">
          <strong>Recent alerts & signals</strong>
          <span className="tabular-nums">{unreadCount} unread</span>
        </div>

        {visibleNotifications.length > 0 ? (
          visibleNotifications.map((n) => {
            const style = notificationStyle(n.type);
            return (
              <div className={`notification-row ${n.read ? "is-read" : "is-unread"}`} key={n.id}>
                <div className={`notification-icon ${style.color}`}>{style.icon}</div>
                <div className="notification-copy">
                  <div className="notification-title-row">
                    <strong>{n.title}</strong>
                    {!n.read && <span className="notif-unread-badge">Unread</span>}
                    <span className="notif-meta-pill">{style.label}</span>
                    {n.periodKey && <span className="notif-meta-pill">{n.periodKey}</span>}
                  </div>
                  <p>{n.message}</p>
                  <div className="notification-foot-row tabular-nums">
                    <span>{formatDateTime(n.createdAt)}</span>
                    {n.thresholdAmount != null && n.currentAmount != null && (
                      <small>
                        Threshold: {money(n.thresholdAmount, currency)} · Current: {money(n.currentAmount, currency)}
                      </small>
                    )}
                  </div>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    className="mark-read"
                    disabled={markingId === n.id || markingAll}
                    onClick={() => handleMarkRead(n.id)}
                  >
                    {markingId === n.id ? "..." : "Mark read"}
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <EmptyStateCard
            icon={<Bell size={20} />}
            title={filter === "UNREAD" ? "No unread notifications" : "All guardrails clear"}
            description={
              filter === "UNREAD"
                ? "Every active notification has been acknowledged."
                : "Alerts appear automatically when spending warnings or savings floors trigger."
            }
          />
        )}
      </div>
    </>
  );
}
