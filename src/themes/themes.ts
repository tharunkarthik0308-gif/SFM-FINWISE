export type ThemeId =
  | "cyber-silver"
  | "sand-luxe"
  | "neon-black"
  | "midnight-coral"
  | "arctic-frost"
  | "obsidian-luxe";

export interface ThemeTokens {
  "--bg-deep": string;
  "--bg-elevated": string;
  "--surface-charcoal": string;
  "--surface-charcoal-2": string;
  "--surface-metallic-dark": string;
  "--surface-glass": string;
  "--surface-input": string;
  "--hero-gradient": string;
  "--hero-border": string;
  "--hero-ink": string;
  "--hero-muted": string;
  "--hero-chip-bg": string;
  "--hero-chip-fg": string;
  "--silver-ice": string;
  "--silver-bright": string;
  "--text-muted": string;
  "--border-grey": string;
  "--border-subtle": string;
  "--neon-blue": string;
  "--neon-blue-hover": string;
  "--neon-blue-ink": string;
  "--neon-blue-soft": string;
  "--neon-blue-border": string;
  "--neon-blue-glow": string;
  "--accent-secondary": string;
  "--positive": string;
  "--positive-soft": string;
  "--danger": string;
  "--danger-soft": string;
  "--warning": string;
  "--warning-soft": string;
  "--chart-income": string;
  "--chart-expense": string;
  "--ring-track": string;
  "--ambient-glow-1": string;
  "--ambient-glow-2": string;
}

export interface ThemeDefinition {
  id: ThemeId;
  code: string;
  name: string;
  subtitle: string;
  description: string;
  swatches: [string, string, string, string];
  chartColors: string[];
  tokens: ThemeTokens;
}

export const DEFAULT_THEME_ID: ThemeId = "cyber-silver";

export const THEMES: ThemeDefinition[] = [
  {
    id: "cyber-silver",
    code: "THEME 01",
    name: "Cyber Silver",
    subtitle: "Deep Black · Ice Silver · Electric Neon Blue",
    description: "Signature metallic silver surfaces suspended in deep obsidian with precision neon blue highlights.",
    swatches: ["#050608", "#D8DEE5", "#00B8FF", "#15191E"],
    chartColors: ["#00B8FF", "#D8DEE5", "#3882F6", "#9AA5B2", "#38D3FF", "#64707D", "#7CC8FF", "#4E5763"],
    tokens: {
      "--bg-deep": "#050608",
      "--bg-elevated": "#0B0E12",
      "--surface-charcoal": "#15191E",
      "--surface-charcoal-2": "#1D232B",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(29, 35, 43, 0.94) 0%, rgba(21, 25, 30, 0.98) 58%, rgba(14, 17, 22, 1) 100%)",
      "--surface-glass": "rgba(21, 25, 30, 0.72)",
      "--surface-input": "#0D1014",
      "--hero-gradient": "linear-gradient(135deg, #F3F6FA 0%, #D8DEE5 38%, #A5B0BD 72%, #E2E7ED 100%)",
      "--hero-border": "#EFF3F8",
      "--hero-ink": "#050608",
      "--hero-muted": "#2D3540",
      "--hero-chip-bg": "rgba(5, 6, 8, 0.1)",
      "--hero-chip-fg": "#0B0E12",
      "--silver-ice": "#D8DEE5",
      "--silver-bright": "#EFF3F8",
      "--text-muted": "#858D98",
      "--border-grey": "#272D35",
      "--border-subtle": "rgba(216, 222, 229, 0.08)",
      "--neon-blue": "#00B8FF",
      "--neon-blue-hover": "#2AD0FF",
      "--neon-blue-ink": "#050608",
      "--neon-blue-soft": "rgba(0, 184, 255, 0.14)",
      "--neon-blue-border": "rgba(0, 184, 255, 0.34)",
      "--neon-blue-glow": "0 8px 24px rgba(0, 184, 255, 0.24)",
      "--accent-secondary": "#D8DEE5",
      "--positive": "#2EE59D",
      "--positive-soft": "rgba(46, 229, 157, 0.14)",
      "--danger": "#FF5C77",
      "--danger-soft": "rgba(255, 92, 119, 0.14)",
      "--warning": "#FFB84D",
      "--warning-soft": "rgba(255, 184, 77, 0.14)",
      "--chart-income": "#00B8FF",
      "--chart-expense": "#D8DEE5",
      "--ring-track": "#1E242C",
      "--ambient-glow-1": "rgba(0, 184, 255, 0.09)",
      "--ambient-glow-2": "rgba(216, 222, 229, 0.05)"
    }
  },
  {
    id: "sand-luxe",
    code: "THEME 02",
    name: "Sand Luxe",
    subtitle: "Deep Black · Sand Beige · Ice Silver",
    description: "Warm brushed champagne-sand metallics paired with architectural silver typography on deep black.",
    swatches: ["#070605", "#E5D3B3", "#D8DEE5", "#171411"],
    chartColors: ["#E5D3B3", "#D8DEE5", "#C4A77D", "#9B9184", "#F2E6D0", "#6E655B", "#B8996C", "#7A746C"],
    tokens: {
      "--bg-deep": "#070605",
      "--bg-elevated": "#100E0C",
      "--surface-charcoal": "#171411",
      "--surface-charcoal-2": "#211C17",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(33, 28, 23, 0.94) 0%, rgba(23, 20, 17, 0.98) 60%, rgba(15, 13, 11, 1) 100%)",
      "--surface-glass": "rgba(23, 20, 17, 0.76)",
      "--surface-input": "#0E0C0A",
      "--hero-gradient": "linear-gradient(135deg, #F6EFE3 0%, #E5D3B3 42%, #B59C79 78%, #EFE2CD 100%)",
      "--hero-border": "#F3E8D6",
      "--hero-ink": "#0A0806",
      "--hero-muted": "#3B3227",
      "--hero-chip-bg": "rgba(10, 8, 6, 0.11)",
      "--hero-chip-fg": "#120F0B",
      "--silver-ice": "#E6DFD5",
      "--silver-bright": "#F7F2EA",
      "--text-muted": "#9B9184",
      "--border-grey": "#2D2720",
      "--border-subtle": "rgba(229, 211, 179, 0.09)",
      "--neon-blue": "#E5D3B3",
      "--neon-blue-hover": "#F0E2CA",
      "--neon-blue-ink": "#090705",
      "--neon-blue-soft": "rgba(229, 211, 179, 0.14)",
      "--neon-blue-border": "rgba(229, 211, 179, 0.36)",
      "--neon-blue-glow": "0 8px 24px rgba(229, 211, 179, 0.2)",
      "--accent-secondary": "#D8DEE5",
      "--positive": "#4ADE9B",
      "--positive-soft": "rgba(74, 222, 155, 0.14)",
      "--danger": "#F87171",
      "--danger-soft": "rgba(248, 113, 113, 0.14)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.14)",
      "--chart-income": "#E5D3B3",
      "--chart-expense": "#D8DEE5",
      "--ring-track": "#241F1A",
      "--ambient-glow-1": "rgba(229, 211, 179, 0.08)",
      "--ambient-glow-2": "rgba(216, 222, 229, 0.05)"
    }
  },
  {
    id: "neon-black",
    code: "THEME 03",
    name: "Neon Black",
    subtitle: "Deep Black · Electric Neon Blue · Charcoal",
    description: "Stealth carbon-black flagship card with razor-sharp electric blue luminance and minimal chrome.",
    swatches: ["#030406", "#00B8FF", "#12151B", "#E6EDF5"],
    chartColors: ["#00B8FF", "#94A3B8", "#38BDF8", "#E2E8F0", "#0284C7", "#64748B", "#7DD3FC", "#475569"],
    tokens: {
      "--bg-deep": "#030406",
      "--bg-elevated": "#090B0F",
      "--surface-charcoal": "#12151B",
      "--surface-charcoal-2": "#181D26",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(24, 29, 38, 0.94) 0%, rgba(16, 20, 27, 0.98) 60%, rgba(10, 12, 17, 1) 100%)",
      "--surface-glass": "rgba(18, 21, 27, 0.78)",
      "--surface-input": "#0A0D12",
      "--hero-gradient": "linear-gradient(135deg, #1E2836 0%, #10151E 50%, #17273C 100%)",
      "--hero-border": "rgba(0, 184, 255, 0.48)",
      "--hero-ink": "#F2F7FC",
      "--hero-muted": "#9AA8BA",
      "--hero-chip-bg": "rgba(0, 184, 255, 0.16)",
      "--hero-chip-fg": "#5CD6FF",
      "--silver-ice": "#DCE5F0",
      "--silver-bright": "#F4F8FD",
      "--text-muted": "#7D8B9D",
      "--border-grey": "#222936",
      "--border-subtle": "rgba(0, 184, 255, 0.1)",
      "--neon-blue": "#00B8FF",
      "--neon-blue-hover": "#33C8FF",
      "--neon-blue-ink": "#030406",
      "--neon-blue-soft": "rgba(0, 184, 255, 0.16)",
      "--neon-blue-border": "rgba(0, 184, 255, 0.42)",
      "--neon-blue-glow": "0 8px 26px rgba(0, 184, 255, 0.3)",
      "--accent-secondary": "#94A3B8",
      "--positive": "#22E59B",
      "--positive-soft": "rgba(34, 229, 155, 0.14)",
      "--danger": "#FF5C77",
      "--danger-soft": "rgba(255, 92, 119, 0.14)",
      "--warning": "#FFB84D",
      "--warning-soft": "rgba(255, 184, 77, 0.14)",
      "--chart-income": "#00B8FF",
      "--chart-expense": "#94A3B8",
      "--ring-track": "#1A202B",
      "--ambient-glow-1": "rgba(0, 184, 255, 0.13)",
      "--ambient-glow-2": "rgba(56, 130, 246, 0.06)"
    }
  },
  {
    id: "midnight-coral",
    code: "THEME 04",
    name: "Midnight Coral",
    subtitle: "Midnight Black · Coral · Warm Cream",
    description: "Expressive dusk-rose metallic luxury anchored by warm cream readability and vibrant coral signals.",
    swatches: ["#08060A", "#FF6F61", "#F5ECE6", "#18131A"],
    chartColors: ["#FF6F61", "#F5ECE6", "#FB923C", "#D6C5BE", "#FDA4AF", "#8C7A82", "#FECDD3", "#685861"],
    tokens: {
      "--bg-deep": "#08060A",
      "--bg-elevated": "#110D13",
      "--surface-charcoal": "#18131A",
      "--surface-charcoal-2": "#221B25",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(34, 27, 37, 0.95) 0%, rgba(24, 19, 26, 0.98) 60%, rgba(15, 11, 17, 1) 100%)",
      "--surface-glass": "rgba(24, 19, 26, 0.76)",
      "--surface-input": "#100C12",
      "--hero-gradient": "linear-gradient(135deg, #FBF2ED 0%, #F1D3C8 44%, #D99284 82%, #F6DFD7 100%)",
      "--hero-border": "#FCE8E0",
      "--hero-ink": "#120A0E",
      "--hero-muted": "#422E35",
      "--hero-chip-bg": "rgba(18, 10, 14, 0.11)",
      "--hero-chip-fg": "#1C0F14",
      "--silver-ice": "#EFE4DF",
      "--silver-bright": "#FAF3F0",
      "--text-muted": "#9E8D95",
      "--border-grey": "#30242D",
      "--border-subtle": "rgba(245, 236, 230, 0.08)",
      "--neon-blue": "#FF6F61",
      "--neon-blue-hover": "#FF8B7F",
      "--neon-blue-ink": "#0A0507",
      "--neon-blue-soft": "rgba(255, 111, 97, 0.15)",
      "--neon-blue-border": "rgba(255, 111, 97, 0.36)",
      "--neon-blue-glow": "0 8px 24px rgba(255, 111, 97, 0.24)",
      "--accent-secondary": "#F5ECE6",
      "--positive": "#34D399",
      "--positive-soft": "rgba(52, 211, 153, 0.14)",
      "--danger": "#FB7185",
      "--danger-soft": "rgba(251, 113, 133, 0.14)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.14)",
      "--chart-income": "#FF6F61",
      "--chart-expense": "#F5ECE6",
      "--ring-track": "#261E29",
      "--ambient-glow-1": "rgba(255, 111, 97, 0.1)",
      "--ambient-glow-2": "rgba(245, 236, 230, 0.05)"
    }
  },
  {
    id: "arctic-frost",
    code: "THEME 05",
    name: "Arctic Frost",
    subtitle: "Deep Black · Cool Silver · Ice Blue",
    description: "Crisp glacial-silver surfaces with translucent frost slate and serene ice-blue precision optics.",
    swatches: ["#05080B", "#7DD3FC", "#DCE7F2", "#131A22"],
    chartColors: ["#7DD3FC", "#DCE7F2", "#38BDF8", "#94A7BC", "#BAE6FD", "#64768A", "#E0F2FE", "#4C5E70"],
    tokens: {
      "--bg-deep": "#05080B",
      "--bg-elevated": "#0B1016",
      "--surface-charcoal": "#131A22",
      "--surface-charcoal-2": "#1B242F",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(27, 36, 47, 0.94) 0%, rgba(19, 26, 34, 0.98) 60%, rgba(12, 17, 23, 1) 100%)",
      "--surface-glass": "rgba(19, 26, 34, 0.74)",
      "--surface-input": "#0B1117",
      "--hero-gradient": "linear-gradient(135deg, #F2F8FF 0%, #D3E4F5 44%, #95B4D2 80%, #E3EFFA 100%)",
      "--hero-border": "#EDF6FF",
      "--hero-ink": "#071019",
      "--hero-muted": "#28394B",
      "--hero-chip-bg": "rgba(7, 16, 25, 0.1)",
      "--hero-chip-fg": "#0B1826",
      "--silver-ice": "#DCE7F2",
      "--silver-bright": "#F1F7FD",
      "--text-muted": "#8797A8",
      "--border-grey": "#24313F",
      "--border-subtle": "rgba(125, 211, 252, 0.09)",
      "--neon-blue": "#7DD3FC",
      "--neon-blue-hover": "#9EE0FD",
      "--neon-blue-ink": "#040A10",
      "--neon-blue-soft": "rgba(125, 211, 252, 0.15)",
      "--neon-blue-border": "rgba(125, 211, 252, 0.36)",
      "--neon-blue-glow": "0 8px 24px rgba(125, 211, 252, 0.22)",
      "--accent-secondary": "#DCE7F2",
      "--positive": "#34D399",
      "--positive-soft": "rgba(52, 211, 153, 0.14)",
      "--danger": "#FB7185",
      "--danger-soft": "rgba(251, 113, 133, 0.14)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.14)",
      "--chart-income": "#7DD3FC",
      "--chart-expense": "#DCE7F2",
      "--ring-track": "#1C2733",
      "--ambient-glow-1": "rgba(125, 211, 252, 0.1)",
      "--ambient-glow-2": "rgba(220, 231, 242, 0.05)"
    }
  },
  {
    id: "obsidian-luxe",
    code: "THEME 06",
    name: "Obsidian Luxe",
    subtitle: "Deep Black · Champagne Gold · Soft Cream",
    description: "Private-banking champagne gold patina framed by velvet black obsidian and warm cream contrast.",
    swatches: ["#060607", "#E6C15A", "#F3EFE6", "#151411"],
    chartColors: ["#E6C15A", "#F3EFE6", "#C89F3D", "#9B9486", "#F7DF94", "#706A5E", "#D4AF37", "#585247"],
    tokens: {
      "--bg-deep": "#060607",
      "--bg-elevated": "#0E0D0B",
      "--surface-charcoal": "#151411",
      "--surface-charcoal-2": "#1F1D18",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(31, 29, 24, 0.95) 0%, rgba(21, 20, 17, 0.98) 60%, rgba(13, 12, 10, 1) 100%)",
      "--surface-glass": "rgba(21, 20, 17, 0.78)",
      "--surface-input": "#0D0C0A",
      "--hero-gradient": "linear-gradient(135deg, #FAF0CA 0%, #E6C15A 44%, #AD872C 80%, #F1DC97 100%)",
      "--hero-border": "#FAF1CE",
      "--hero-ink": "#0A0804",
      "--hero-muted": "#3A311D",
      "--hero-chip-bg": "rgba(10, 8, 4, 0.12)",
      "--hero-chip-fg": "#120E05",
      "--silver-ice": "#EDE8DD",
      "--silver-bright": "#F7F3EA",
      "--text-muted": "#928B7D",
      "--border-grey": "#2B271D",
      "--border-subtle": "rgba(230, 193, 90, 0.1)",
      "--neon-blue": "#E6C15A",
      "--neon-blue-hover": "#F0D17B",
      "--neon-blue-ink": "#080603",
      "--neon-blue-soft": "rgba(230, 193, 90, 0.15)",
      "--neon-blue-border": "rgba(230, 193, 90, 0.38)",
      "--neon-blue-glow": "0 8px 24px rgba(230, 193, 90, 0.22)",
      "--accent-secondary": "#F3EFE6",
      "--positive": "#34D399",
      "--positive-soft": "rgba(52, 211, 153, 0.14)",
      "--danger": "#F87171",
      "--danger-soft": "rgba(248, 113, 113, 0.14)",
      "--warning": "#F59E0B",
      "--warning-soft": "rgba(245, 158, 11, 0.14)",
      "--chart-income": "#E6C15A",
      "--chart-expense": "#F3EFE6",
      "--ring-track": "#221F18",
      "--ambient-glow-1": "rgba(230, 193, 90, 0.1)",
      "--ambient-glow-2": "rgba(243, 239, 230, 0.04)"
    }
  }
];

const THEME_MAP = new Map<string, ThemeDefinition>(THEMES.map((t) => [t.id, t]));

export function isThemeId(value?: string | null): value is ThemeId {
  return Boolean(value && THEME_MAP.has(value.toLowerCase()));
}

export function resolveThemeId(value?: string | null): ThemeId {
  if (!value) return DEFAULT_THEME_ID;
  const normalized = value.trim().toLowerCase();
  if (THEME_MAP.has(normalized)) {
    return normalized as ThemeId;
  }
  return DEFAULT_THEME_ID;
}

export function getThemeDefinition(id?: string | null): ThemeDefinition {
  return THEME_MAP.get(resolveThemeId(id)) || THEMES[0];
}
