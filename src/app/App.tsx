import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  Ellipsis,
  Flag,
  Home,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Palette,
  Search,
  Settings,
  Target,
  Wallet,
  X
} from "lucide-react";
import { AmbientBackdrop, CyberBrand } from "../components/CyberUI";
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

const mobileTabItems = [
  { label: "Home", path: "/dashboard", icon: Home },
  { label: "Transactions", path: "/transactions", icon: CreditCard },
  { label: "Budgets", path: "/budgets", icon: Wallet },
  { label: "Goals", path: "/goals", icon: Flag }
];

function RouteFallback() {
  return (
    <div className="panel">
      <div className="empty-state">Loading workspace module...</div>
    </div>
  );
}

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <>
        <AmbientBackdrop />
        <div className="auth-shell">
          <div className="panel auth-card">
            <div className="empty-state">Verifying your session...</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AmbientBackdrop />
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
    </>
  );
}

function ProtectedShell() {
  const { user, logout } = useAuth();
  const { unreadCount, error } = useFinance();
  const { activeTheme, isPreviewing, savingTheme, applyTheme, cancelPreview } = useTheme();
  const [moreOpen, setMoreOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const profileWrapRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setProfileOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleShortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setProfileOpen(false);
        setMoreOpen(false);
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!profileOpen) return;
    function handleOutside(e: MouseEvent) {
      if (profileWrapRef.current && !profileWrapRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [profileOpen]);

  const title =
    navItems.find((n) => n.path === location.pathname)?.label ||
    (location.pathname === "/notifications" ? "Notifications" : "Settings");

  const isMoreRoute =
    location.pathname === "/analytics" ||
    location.pathname === "/notifications" ||
    location.pathname === "/settings";

  const initials = getInitials(user?.fullName);

  async function handleLogout() {
    setProfileOpen(false);
    setMoreOpen(false);
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      {/* Desktop Left Fixed Sidebar (>960px) */}
      <aside className="sidebar" aria-label="Desktop navigation">
        <div className="sidebar-brand-row">
          <CyberBrand subtitle={`${activeTheme.name.toUpperCase()} EDITION`} />
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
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
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Bell size={18} />
            <span>Notifications</span>
            {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="sidebar-bottom" ref={profileWrapRef}>
          <div className="vault-status-card">
            <div className="vault-status-head">
              <span className="vault-pulse" />
              <strong>{activeTheme.code} · {activeTheme.name.toUpperCase()}</strong>
            </div>
            <p>Live PostgreSQL ledger sync & guardrail monitoring active.</p>
            <button type="button" onClick={() => navigate("/settings")}>
              <Palette size={12} /> Theme Gallery & rules <ChevronRight size={14} />
            </button>
          </div>

          <button
            type="button"
            className="user-mini"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className="avatar">{initials}</div>
            <div className="user-meta">
              <strong>{user?.fullName || "Account"}</strong>
              <span>{user?.email || "Personal account"}</span>
            </div>
            <Ellipsis size={18} />
          </button>

          {profileOpen && (
            <div className="profile-pop" role="menu">
              <NavLink to="/settings" role="menuitem" onClick={() => setProfileOpen(false)}>
                <Settings size={14} /> Account & themes
              </NavLink>
              <button type="button" role="menuitem" onClick={handleLogout}>
                <LogOut size={14} /> Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <div className="mobile-brand-header">
              <CyberBrand compact />
            </div>
            <div className="breadcrumbs">
              <span>Workspace</span>
              <ChevronRight size={14} />
              <strong>{title}</strong>
            </div>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={15} />
              <input
                ref={searchInputRef}
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Search ledger..."
                aria-label="Search transactions"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const query = topSearch.trim();
                    navigate(query ? `/transactions?search=${encodeURIComponent(query)}` : "/transactions");
                  }
                }}
              />
              <kbd>⌘K</kbd>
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
              <Bell size={18} />
              {unreadCount > 0 && <i />}
            </NavLink>
            <button
              type="button"
              className="top-avatar"
              aria-label="Open settings"
              onClick={() => navigate("/settings")}
              title={user?.fullName || "Account settings"}
            >
              {initials}
            </button>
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

      {/* Mobile & Tablet iOS Frosted Bottom Tab Bar (<= 960px only) */}
      <nav className="mobile-tab-bar" aria-label="Mobile navigation">
        {mobileTabItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setMoreOpen(false)}
            className={({ isActive }) => `mobile-tab-item ${isActive && !moreOpen ? "active" : ""}`}
          >
            <span className="mobile-tab-icon">
              <item.icon size={19} />
            </span>
            <span className="mobile-tab-label">{item.label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          className={`mobile-tab-item ${moreOpen || isMoreRoute ? "active" : ""}`}
          aria-expanded={moreOpen}
          aria-label="More navigation options"
          onClick={() => setMoreOpen((prev) => !prev)}
        >
          <span className="mobile-tab-icon">
            <MoreHorizontal size={19} />
            {unreadCount > 0 && <i className="mobile-tab-dot" />}
          </span>
          <span className="mobile-tab-label">More</span>
        </button>
      </nav>

      {/* iOS Frosted More Action Sheet */}
      {moreOpen && (
        <div
          className="mobile-sheet-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMoreOpen(false);
          }}
        >
          <div className="mobile-more-sheet" role="dialog" aria-modal="true" aria-label="More workspace options">
            <div className="mobile-sheet-handle" aria-hidden="true" />
            <div className="mobile-sheet-head">
              <div className="mobile-sheet-user">
                <div className="avatar">{initials}</div>
                <div className="user-meta">
                  <strong>{user?.fullName || "Account"}</strong>
                  <span>{activeTheme.name} Edition</span>
                </div>
              </div>
              <button
                type="button"
                className="mobile-sheet-close"
                aria-label="Close menu"
                onClick={() => setMoreOpen(false)}
              >
                <X size={17} />
              </button>
            </div>

            <div className="mobile-sheet-links">
              <button
                type="button"
                className={`mobile-sheet-link ${location.pathname === "/analytics" ? "active" : ""}`}
                onClick={() => {
                  setMoreOpen(false);
                  navigate("/analytics");
                }}
              >
                <span className="mobile-sheet-icon"><Activity size={18} /></span>
                <div>
                  <strong>Analytics</strong>
                  <span>Income trends & category shares</span>
                </div>
                <ChevronRight size={16} />
              </button>

              <button
                type="button"
                className={`mobile-sheet-link ${location.pathname === "/notifications" ? "active" : ""}`}
                onClick={() => {
                  setMoreOpen(false);
                  navigate("/notifications");
                }}
              >
                <span className="mobile-sheet-icon"><Bell size={18} /></span>
                <div>
                  <strong>Notifications</strong>
                  <span>Spending warnings & savings alerts</span>
                </div>
                {unreadCount > 0 ? (
                  <span className="notification-count">{unreadCount}</span>
                ) : (
                  <ChevronRight size={16} />
                )}
              </button>

              <button
                type="button"
                className={`mobile-sheet-link ${location.pathname === "/settings" ? "active" : ""}`}
                onClick={() => {
                  setMoreOpen(false);
                  navigate("/settings");
                }}
              >
                <span className="mobile-sheet-icon"><Palette size={18} /></span>
                <div>
                  <strong>Settings & 8 Themes</strong>
                  <span>Currency, rules & visual studio</span>
                </div>
                <ChevronRight size={16} />
              </button>

              <button type="button" className="mobile-sheet-link danger" onClick={handleLogout}>
                <span className="mobile-sheet-icon"><LogOut size={18} /></span>
                <div>
                  <strong>Sign out</strong>
                  <span>End authenticated session</span>
                </div>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
