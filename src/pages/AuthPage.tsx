import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, ShieldCheck, Target, Wallet } from "lucide-react";
import { CyberBrand } from "../components/CyberUI";
import { extractApiError } from "../services/apiClient";
import { useAuth } from "../store/AuthContext";
import { useTheme } from "../store/ThemeContext";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useAuth();
  const { activeTheme } = useTheme();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(fullName, email, password);
      } else {
        await login(email, password);
      }
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(extractApiError(err, isRegister ? "Registration failed." : "Login failed."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-layout">
        <section className="panel auth-showcase">
          <div className="auth-showcase-top">
            <CyberBrand subtitle={`${activeTheme.name.toUpperCase()} EDITION`} />
            <span className="auth-security-badge">
              <Lock size={12} /> JWT PROTECTED
            </span>
          </div>

          <div className="auth-showcase-hero">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              COMMERCIAL PERSONAL WEALTH OS
            </div>
            <h1>Precision financial intelligence in real time.</h1>
            <p>
              Unify cash flow analytics, dynamic PostgreSQL category budgets, savings vaults, and automated rule-based
              alerts inside a high-contrast institutional workspace.
            </p>

            {/* Architectural Metallic Vault Preview Visual */}
            <div className="auth-vault-emblem">
              <div className="auth-vault-card-visual">
                <div className="auth-vault-card-head">
                  <span>SFM · FINWISE VAULT</span>
                  <small>LIVE TELEMETRY</small>
                </div>
                <div className="auth-vault-card-mid">
                  <span>PostgreSQL Ledger Sync</span>
                  <strong>Active · Real-Time Calculations</strong>
                </div>
                <div className="auth-vault-card-foot">
                  <span>Budgets · Goals · Analytics · Alerts</span>
                  <i>256-BIT JWT</i>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-features">
            <div className="auth-feature-item">
              <div className="auth-feature-icon"><Wallet size={17} /></div>
              <div>
                <strong>Live Ledger Engine</strong>
                <span>Transactions recalculate category utilization and spendable headroom automatically.</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon"><Target size={17} /></div>
              <div>
                <strong>Independent Alert Guardrails</strong>
                <span>Configure spending warnings and minimum savings floors per evaluation cycle.</span>
              </div>
            </div>
            <div className="auth-feature-item">
              <div className="auth-feature-icon"><ShieldCheck size={17} /></div>
              <div>
                <strong>Isolated Account Security</strong>
                <span>Strict user-scoped queries protected by JWT authentication on every endpoint.</span>
              </div>
            </div>
          </div>
        </section>

        <div className="panel auth-card">
          <div className="auth-mobile-brand">
            <CyberBrand compact />
          </div>
          <div className="auth-card-eyebrow">
            {isRegister ? "NEW WORKSPACE" : "SECURE ACCESS"}
          </div>
          <h2 className="auth-title">
            {isRegister ? "Create your account" : "Welcome back"}
          </h2>
          <p className="auth-sub">
            {isRegister
              ? "Sign up to manage your transactions, budgets, and savings goals."
              : "Sign in with your Smart Finance Manager credentials."}
          </p>

          {error && <div className="status-banner error">{error}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            {isRegister && (
              <label className="full-field">
                Full name
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Chandru M"
                />
              </label>
            )}
            <label className="full-field">
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </label>
            <label className="full-field">
              Password
              <div className="password-field-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isRegister ? "At least 8 characters" : "Enter password"}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <div className="modal-actions full-field">
              <button className="button button-primary" style={{ width: "100%" }} disabled={submitting} type="submit">
                {submitting ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
              </button>
            </div>
          </form>

          <div className="auth-switch">
            {isRegister ? (
              <>
                Already have an account? <Link to="/login">Sign in</Link>
              </>
            ) : (
              <>
                Don't have an account? <Link to="/register">Create account</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
