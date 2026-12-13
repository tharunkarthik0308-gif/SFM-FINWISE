import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  Ellipsis,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Search,
  Settings,
  Target,
  Wallet
} from "lucide-react";
import { CyberBrand } from "../components/CyberUI";
import { useAuth } from "../store/AuthContext";
import { useFinance } from "../store/FinanceContext";
import { useTheme } from "../store/ThemeContext";
import { getInitials } from "../utils/format";

const AuthPage = lazy(() => import("../pages/AuthPage").then((m) => ({ default: m.AuthPage })));
const DashboardPage = lazy(() => import("../pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const TransactionsPage = lazy(() => import("../pages/TransactionsPage").then((m) => ({ default: m.TransactionsPage })));
const BudgetsPage = lazy(() => import("../pages/BudgetsPage").then((m) => ({ default: m.BudgetsPage })));
const GoalsPage = lazy(() => import("../pages/GoalsPage").then((m) => ({ default: m.GoalsPage })));
const AnalyticsPage = lazy(() => import("../pages/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage })));
const NotificationsPage = lazy(() => import("../pages/NotificationsPage").then((m) => ({ default: m.NotificationsPage })));
const SettingsPage = lazy(() => import("../pages/SettingsPage").then((m) => ({ default: m.SettingsPage })));

const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", path: "/transactions", icon: CreditCard },
  { label: "Budgets", path: "/budgets", icon: Wallet },
  { label: "Savings goals", path: "/goals", icon: Target },
  { label: "Analytics", path: "/analytics", icon: Activity }
];

function RouteFallback() {
  return (
    <div className="panel">
      <div className="empty-state">Loading module...</div>
    </div>
  );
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
    <Suspense fallback={<RouteFallback />}>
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
    </Suspense>
  );
}

function ProtectedShell() {
  const { user, logout } = useAuth();
  const { unreadCount, error } = useFinance();
  const { activeTheme, isPreviewing, savingTheme, applyTheme, cancelPreview } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    function handleShortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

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
        <CyberBrand subtitle={`${activeTheme.name.toUpperCase()} EDITION`} />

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
              {item.label === "Dashboard" && <span className="nav-dot" />}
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
          <div className="vault-status-card">
            <div className="vault-status-head">
              <span className="vault-pulse" />
              <strong>{activeTheme.code} · SYNCED</strong>
            </div>
            <p>Live PostgreSQL ledger & guardrail alerts active.</p>
            <button onClick={() => { setMobileOpen(false); navigate("/settings"); }}>
              <Palette size={12} /> Theme & rules <ChevronRight size={14} />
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
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu">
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
                ref={searchInputRef}
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Search anything..."
                aria-label="Search transactions"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const query = topSearch.trim();
                    navigate(query ? `/transactions?search=${encodeURIComponent(query)}` : "/transactions");
                  }
                }}
              />
              <kbd>⌘ K</kbd>
            </div>
            <button
              type="button"
              className="theme-chip-trigger"
              onClick={() => navigate("/settings")}
              title="Open Theme Gallery"
            >
              <span className="theme-chip-swatch" style={{ backgroundColor: activeTheme.tokens["--neon-blue"] }} />
              <span>{activeTheme.name}</span>
            </button>
            <NavLink to="/notifications" className="icon-button bell-button" aria-label="Notifications">
              <Bell size={19} />
              {unreadCount > 0 && <i />}
            </NavLink>
            <div className="top-avatar">{initials}</div>
          </div>
        </header>

        <div className="page-content">
          {isPreviewing && location.pathname !== "/settings" && (
            <div className="theme-preview-bar global-preview-bar" role="status">
              <div className="theme-preview-copy">
                <span className="theme-preview-dot" />
                <div>
                  <strong>
                    Live Previewing: {activeTheme.code} – {activeTheme.name}
                  </strong>
                  <span>Apply to persist across sessions or cancel to revert.</span>
                </div>
              </div>
              <div className="theme-preview-buttons">
                <button
                  type="button"
                  className="button button-ghost small-button"
                  disabled={savingTheme}
                  onClick={cancelPreview}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="button button-primary small-button"
                  disabled={savingTheme}
                  onClick={() => void applyTheme()}
                >
                  <Check size={14} /> {savingTheme ? "Applying..." : "Apply theme"}
                </button>
              </div>
            </div>
          )}

          {error && <div className="status-banner error">{error}</div>}

          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/budgets" element={<BudgetsPage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default App;
