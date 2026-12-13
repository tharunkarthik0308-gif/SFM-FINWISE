import { Check, Palette, RotateCcw, Sparkles } from "lucide-react";
import { useTheme } from "../store/ThemeContext";
import { DEFAULT_THEME_ID, getThemeDefinition, type ThemeId } from "../themes/themes";

export function ThemeGallery({
  onFeedback
}: {
  onFeedback?: (msg: { type: "success" | "error"; text: string }) => void;
}) {
  const defaultTheme = getThemeDefinition(DEFAULT_THEME_ID);
  const {
    themes,
    appliedThemeId,
    activeThemeId,
    activeTheme,
    isPreviewing,
    savingTheme,
    startPreview,
    applyTheme,
    cancelPreview,
    resetTheme
  } = useTheme();

  async function handleApply(targetId?: ThemeId) {
    try {
      await applyTheme(targetId);
      const chosen = themes.find((t) => t.id === (targetId ?? activeThemeId));
      onFeedback?.({
        type: "success",
        text: `${chosen?.name || "Selected"} theme applied and saved to your account.`
      });
    } catch {
      onFeedback?.({
        type: "error",
        text: "Could not save theme preference. Please try again."
      });
    }
  }

  async function handleReset() {
    try {
      await resetTheme();
      onFeedback?.({
        type: "success",
        text: `Theme reset to ${defaultTheme.name} (Default).`
      });
    } catch {
      onFeedback?.({
        type: "error",
        text: "Failed to reset theme."
      });
    }
  }

  return (
    <section className="panel theme-gallery-panel" aria-label="Theme Gallery">
      <div className="theme-gallery-header">
        <div>
          <div className="eyebrow">
            <Palette size={12} /> VISUAL EXPERIENCE ENGINE · {themes.length} EDITIONS
          </div>
          <h3>Theme Gallery</h3>
          <p>
            Select any edition to preview glass surfaces, typography, and wave palettes live across desktop and mobile
            before applying.
          </p>
        </div>
        <div className="theme-gallery-actions">
          {appliedThemeId !== DEFAULT_THEME_ID && (
            <button
              type="button"
              className="button button-ghost small-button"
              disabled={savingTheme}
              onClick={handleReset}
            >
              <RotateCcw size={13} /> Reset to {defaultTheme.name}
            </button>
          )}
        </div>
      </div>

      {isPreviewing && (
        <div className="theme-preview-bar" role="status">
          <div className="theme-preview-copy">
            <span className="theme-preview-dot" />
            <div>
              <strong>
                Live Preview: {activeTheme.code} – {activeTheme.name}
              </strong>
              <span>Navigate pages or inspect elements before saving. Unapplied previews revert on cancel.</span>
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
              onClick={() => void handleApply()}
            >
              <Check size={14} /> {savingTheme ? "Applying..." : "Apply theme"}
            </button>
          </div>
        </div>
      )}

      <div className="theme-grid">
        {themes.map((theme) => {
          const isApplied = theme.id === appliedThemeId;
          const isActivePreview = theme.id === activeThemeId && isPreviewing;
          const isSelected = theme.id === activeThemeId;

          return (
            <div
              key={theme.id}
              data-theme-card={theme.id}
              className={`theme-card ${isSelected ? "selected" : ""} ${isApplied ? "applied" : ""}`}
            >
              {/* Rich Frosted Glass Miniature Dashboard Preview */}
              <div
                className="theme-mini-canvas"
                style={{
                  backgroundColor: theme.tokens["--bg-deep"],
                  borderColor: isSelected ? theme.tokens["--neon-blue"] : theme.tokens["--glass-border"]
                }}
              >
                <div className="theme-mini-orbs" aria-hidden="true">
                  <span
                    className="theme-mini-orb orb-a"
                    style={{ background: theme.tokens["--ambient-glow-1"] }}
                  />
                  <span
                    className="theme-mini-orb orb-b"
                    style={{ background: theme.tokens["--ambient-glow-2"] }}
                  />
                  <span
                    className="theme-mini-orb orb-c"
                    style={{ background: theme.tokens["--ambient-glow-3"] }}
                  />
                </div>

                <div className="theme-mini-shell" aria-hidden="true">
                  {/* Mini Frosted Sidebar */}
                  <div
                    className="theme-mini-sidebar"
                    style={{
                      background: theme.tokens["--glass-rail"],
                      borderColor: theme.tokens["--glass-border"]
                    }}
                  >
                    <div className="theme-mini-brand-dot" style={{ background: theme.tokens["--neon-blue"] }} />
                    <span
                      className="theme-mini-nav active"
                      style={{
                        background: theme.tokens["--neon-blue-soft"],
                        borderLeftColor: theme.tokens["--neon-blue"]
                      }}
                    />
                    <span className="theme-mini-nav" style={{ background: theme.tokens["--glass-border"] }} />
                    <span className="theme-mini-nav" style={{ background: theme.tokens["--glass-border"] }} />
                    <span className="theme-mini-nav" style={{ background: theme.tokens["--glass-border"] }} />
                  </div>

                  {/* Mini Frosted Workspace */}
                  <div className="theme-mini-main">
                    <div
                      className="theme-mini-topbar"
                      style={{
                        background: theme.tokens["--surface-glass"],
                        borderColor: theme.tokens["--glass-border"]
                      }}
                    >
                      <span className="theme-mini-search" style={{ background: theme.tokens["--surface-input"] }} />
                      <span
                        className="theme-mini-cta"
                        style={{
                          background: theme.tokens["--neon-blue"],
                          color: theme.tokens["--neon-blue-ink"]
                        }}
                      />
                    </div>

                    <div
                      className="theme-mini-hero"
                      style={{
                        background: theme.tokens["--glass-hero"],
                        borderColor: theme.tokens["--hero-border"],
                        boxShadow: `inset 0 1px 0 ${theme.tokens["--glass-highlight"]}`
                      }}
                    >
                      <div className="theme-mini-hero-top">
                        <span style={{ color: theme.tokens["--text-muted"] }}>BALANCE</span>
                        <span
                          className="theme-mini-chip"
                          style={{
                            background: theme.tokens["--positive-soft"],
                            color: theme.tokens["--positive"]
                          }}
                        >
                          +12.8%
                        </span>
                      </div>
                      <strong className="tabular-nums" style={{ color: theme.tokens["--hero-ink"] }}>
                        ₹2,46,800
                      </strong>
                    </div>

                    <div className="theme-mini-metrics">
                      <div
                        className="theme-mini-chart-card"
                        style={{
                          background: theme.tokens["--glass-surface"],
                          borderColor: theme.tokens["--glass-border"],
                          boxShadow: `inset 0 1px 0 ${theme.tokens["--glass-highlight"]}`
                        }}
                      >
                        <div className="theme-mini-bars">
                          <span style={{ height: "54%", background: theme.tokens["--chart-income"] }} />
                          <span style={{ height: "78%", background: theme.tokens["--chart-income"] }} />
                          <span style={{ height: "44%", background: theme.tokens["--danger"] }} />
                          <span style={{ height: "92%", background: theme.tokens["--neon-blue"] }} />
                        </div>
                        <div className="theme-mini-progress-track">
                          <span
                            className="theme-mini-progress-fill"
                            style={{ background: theme.tokens["--neon-blue"] }}
                          />
                        </div>
                      </div>

                      {isApplied ? (
                        <span
                          className="theme-wave-check"
                          style={{
                            backgroundColor: theme.tokens["--neon-blue"],
                            color: theme.tokens["--neon-blue-ink"]
                          }}
                        >
                          <Check size={11} />
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              <div className="theme-card-body">
                <div className="theme-card-meta">
                  <span className="theme-code">{theme.code}</span>
                  {isApplied ? (
                    <span className="theme-status active">
                      <Check size={11} /> Active
                    </span>
                  ) : isActivePreview ? (
                    <span className="theme-status previewing">
                      <Sparkles size={11} /> Previewing
                    </span>
                  ) : theme.id === DEFAULT_THEME_ID ? (
                    <span className="theme-status">Default</span>
                  ) : null}
                </div>

                <h4>{theme.name}</h4>
                <p className="theme-sub">{theme.subtitle}</p>

                <div className="theme-card-footer">
                  <div className="theme-swatches" aria-label={`${theme.name} palette`}>
                    {theme.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="theme-swatch"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <div className="theme-card-btns">
                    {!isApplied && (
                      <button
                        type="button"
                        className="button button-ghost small-button"
                        disabled={savingTheme}
                        onClick={() => startPreview(theme.id)}
                      >
                        {isActivePreview ? "Previewing" : "Preview"}
                      </button>
                    )}
                    <button
                      type="button"
                      className={`button small-button ${isApplied ? "button-soft" : "button-primary"}`}
                      disabled={savingTheme || isApplied}
                      onClick={() => void handleApply(theme.id)}
                    >
                      {isApplied ? "Applied" : "Apply"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
