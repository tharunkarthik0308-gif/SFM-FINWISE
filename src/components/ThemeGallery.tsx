import { Check, Palette, RotateCcw, Sparkles } from "lucide-react";
import { useTheme } from "../store/ThemeContext";
import { DEFAULT_THEME_ID, type ThemeId } from "../themes/themes";

export function ThemeGallery({
  onFeedback
}: {
  onFeedback?: (msg: { type: "success" | "error"; text: string }) => void;
}) {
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
        text: "Theme reset to Cyber Silver (Default)."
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
            <Palette size={12} /> VISUAL EXPERIENCE ENGINE
          </div>
          <h3>Theme Gallery</h3>
          <p>
            Select any edition to preview the entire workspace live before applying it across sessions.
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
              <RotateCcw size={13} /> Reset to Cyber Silver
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
              <span>Navigate or inspect elements before saving. Unapplied previews revert on cancel.</span>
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
              {/* Actual miniature UI preview rendered strictly from the theme's tokens */}
              <div
                className="theme-mini-canvas"
                style={{
                  backgroundColor: theme.tokens["--bg-deep"],
                  borderColor: theme.tokens["--border-grey"]
                }}
              >
                <div
                  className="theme-mini-rail"
                  style={{
                    backgroundColor: theme.tokens["--bg-elevated"],
                    borderRightColor: theme.tokens["--border-grey"]
                  }}
                >
                  <span
                    className="theme-mini-brand"
                    style={{ backgroundColor: theme.tokens["--neon-blue"] }}
                  />
                  <span
                    className="theme-mini-nav active"
                    style={{
                      backgroundColor: theme.tokens["--neon-blue-soft"],
                      borderLeftColor: theme.tokens["--neon-blue"]
                    }}
                  />
                  <span
                    className="theme-mini-nav"
                    style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
                  />
                  <span
                    className="theme-mini-nav"
                    style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
                  />
                </div>
                <div className="theme-mini-main">
                  <div className="theme-mini-topbar">
                    <span
                      className="theme-mini-pill"
                      style={{ backgroundColor: theme.tokens["--surface-charcoal-2"] }}
                    />
                    <span
                      className="theme-mini-cta"
                      style={{
                        backgroundColor: theme.tokens["--neon-blue"],
                        color: theme.tokens["--neon-blue-ink"]
                      }}
                    >
                      Action
                    </span>
                  </div>
                  <div className="theme-mini-cards">
                    <div
                      className="theme-mini-hero"
                      style={{
                        background: theme.tokens["--hero-gradient"],
                        color: theme.tokens["--hero-ink"],
                        borderColor: theme.tokens["--hero-border"]
                      }}
                    >
                      <small>BALANCE</small>
                      <b>₹44K</b>
                    </div>
                    <div
                      className="theme-mini-chart"
                      style={{
                        backgroundColor: theme.tokens["--surface-charcoal"],
                        borderColor: theme.tokens["--border-grey"]
                      }}
                    >
                      <div className="theme-mini-bars">
                        <i style={{ height: "42%", backgroundColor: theme.tokens["--chart-expense"] }} />
                        <i style={{ height: "75%", backgroundColor: theme.tokens["--chart-income"] }} />
                        <i style={{ height: "54%", backgroundColor: theme.tokens["--chart-expense"] }} />
                        <i style={{ height: "90%", backgroundColor: theme.tokens["--chart-income"] }} />
                      </div>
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
