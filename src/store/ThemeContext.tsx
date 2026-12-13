import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import {
  DEFAULT_THEME_ID,
  getThemeDefinition,
  isThemeId,
  resolveThemeId,
  THEMES,
  type ThemeDefinition,
  type ThemeId
} from "../themes/themes";
import { useAuth } from "./AuthContext";
import { useFinance } from "./FinanceContext";

const STORAGE_PREFIX = "sfm_theme_u_";

interface ThemeContextValue {
  themes: ThemeDefinition[];
  appliedThemeId: ThemeId;
  previewThemeId: ThemeId | null;
  activeThemeId: ThemeId;
  activeTheme: ThemeDefinition;
  isPreviewing: boolean;
  savingTheme: boolean;
  startPreview: (id: ThemeId) => void;
  applyTheme: (id?: ThemeId) => Promise<void>;
  cancelPreview: () => void;
  resetTheme: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyDomTheme(theme: ThemeDefinition) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme.id);
  for (const [key, value] of Object.entries(theme.tokens)) {
    root.style.setProperty(key, value);
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", theme.tokens["--bg-deep"]);
  }
}

function storageKeyForUser(userId?: number): string | null {
  return userId ? `${STORAGE_PREFIX}${userId}` : null;
}

function readStoredTheme(userId?: number): ThemeId {
  const key = storageKeyForUser(userId);
  if (!key) return DEFAULT_THEME_ID;
  try {
    return resolveThemeId(localStorage.getItem(key));
  } catch {
    return DEFAULT_THEME_ID;
  }
}

function writeStoredTheme(userId: number | undefined, themeId: ThemeId) {
  const key = storageKeyForUser(userId);
  if (!key) return;
  try {
    localStorage.setItem(key, themeId);
  } catch {
    // ignore storage errors
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const { preferences, savePreferences } = useFinance();
  const [appliedThemeId, setAppliedThemeId] = useState<ThemeId>(() => readStoredTheme(user?.id));
  const [previewThemeId, setPreviewThemeId] = useState<ThemeId | null>(null);
  const [savingTheme, setSavingTheme] = useState(false);

  // Immediately isolate theme state per user / logout before async preferences return
  useEffect(() => {
    setPreviewThemeId(null);
    if (!isAuthenticated || !user?.id) {
      setAppliedThemeId(DEFAULT_THEME_ID);
      return;
    }
    setAppliedThemeId(readStoredTheme(user.id));
  }, [isAuthenticated, user?.id]);

  // Synchronize applied theme when authenticated user's persisted appearance changes
  const serverAppearance = preferences?.appearance;
  useEffect(() => {
    if (!isAuthenticated || serverAppearance == null) return;
    const serverTheme = isThemeId(serverAppearance)
      ? resolveThemeId(serverAppearance)
      : DEFAULT_THEME_ID;
    setAppliedThemeId((prev) => {
      if (prev !== serverTheme) {
        setPreviewThemeId(null);
      }
      return serverTheme;
    });
    writeStoredTheme(user?.id, serverTheme);
  }, [isAuthenticated, serverAppearance, user?.id]);

  const activeThemeId = previewThemeId ?? appliedThemeId;
  const activeTheme = useMemo(() => getThemeDefinition(activeThemeId), [activeThemeId]);

  useLayoutEffect(() => {
    applyDomTheme(activeTheme);
  }, [activeTheme]);

  const startPreview = useCallback(
    (id: ThemeId) => {
      if (id === appliedThemeId) {
        setPreviewThemeId(null);
      } else {
        setPreviewThemeId(id);
      }
    },
    [appliedThemeId]
  );

  const cancelPreview = useCallback(() => {
    setPreviewThemeId(null);
  }, []);

  const persistTheme = useCallback(
    async (targetId: ThemeId) => {
      setSavingTheme(true);
      try {
        if (preferences) {
          await savePreferences({
            currency: preferences.currency || "INR",
            notificationsEnabled: preferences.notificationsEnabled ?? true,
            appearance: targetId
          });
        }
        setAppliedThemeId(targetId);
        setPreviewThemeId(null);
        writeStoredTheme(user?.id, targetId);
      } finally {
        setSavingTheme(false);
      }
    },
    [preferences, savePreferences, user?.id]
  );

  const applyTheme = useCallback(
    async (id?: ThemeId) => {
      const targetId = id ?? previewThemeId ?? appliedThemeId;
      await persistTheme(targetId);
    },
    [appliedThemeId, persistTheme, previewThemeId]
  );

  const resetTheme = useCallback(async () => {
    await persistTheme(DEFAULT_THEME_ID);
  }, [persistTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themes: THEMES,
      appliedThemeId,
      previewThemeId,
      activeThemeId,
      activeTheme,
      isPreviewing: previewThemeId !== null && previewThemeId !== appliedThemeId,
      savingTheme,
      startPreview,
      applyTheme,
      cancelPreview,
      resetTheme
    }),
    [
      activeTheme,
      activeThemeId,
      appliedThemeId,
      applyTheme,
      cancelPreview,
      previewThemeId,
      resetTheme,
      savingTheme,
      startPreview
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
