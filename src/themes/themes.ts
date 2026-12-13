export type ThemeId =
  | "midnight-sapphire"
  | "burgundy-velvet"
  | "titanium-pearl"
  | "mocha-reserve"
  | "amethyst-noir"
  | "obsidian-luxe"
  | "carbon-aurora"
  | "lunar-chrome";

export interface ThemeTokens {
  "--bg-deep": string;
  "--bg-elevated": string;
  "--surface-charcoal": string;
  "--surface-charcoal-2": string;
  "--surface-metallic-dark": string;
  "--surface-glass": string;
  "--glass-surface": string;
  "--glass-surface-strong": string;
  "--glass-rail": string;
  "--glass-well": string;
  "--glass-hero": string;
  "--glass-border": string;
  "--glass-highlight": string;
  "--tabbar-glass": string;
  "--hero-wave-glow": string;
  "--shadow-card": string;
  "--shadow-elevated": string;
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
  "--chart-grid": string;
  "--ring-track": string;
  "--ambient-glow-1": string;
  "--ambient-glow-2": string;
  "--ambient-glow-3": string;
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

export const DEFAULT_THEME_ID: ThemeId = "midnight-sapphire";

export const THEMES: ThemeDefinition[] = [
  {
    id: "midnight-sapphire",
    code: "THEME 01",
    name: "Midnight Sapphire",
    subtitle: "Midnight Navy · Sapphire Blue · Ice Silver",
    description: "Deep navy-tinted frosted glass panels with royal sapphire rim highlights and crisp ice-silver typography.",
    swatches: ["#060B17", "#4B8DFF", "#DCE6F5", "#111D35"],
    chartColors: ["#4B8DFF", "#DCE6F5", "#38BDF8", "#93B4E8", "#74A8FF", "#687B9C", "#A5F3FC", "#495B7A"],
    tokens: {
      "--bg-deep": "#060B17",
      "--bg-elevated": "#0B1325",
      "--surface-charcoal": "#111D35",
      "--surface-charcoal-2": "#182848",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(24, 40, 72, 0.94) 0%, rgba(16, 28, 52, 0.98) 60%, rgba(10, 17, 34, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(220, 230, 245, 0.085) 0%, rgba(11, 19, 37, 0.5) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(220, 230, 245, 0.095) 0%, rgba(75, 141, 255, 0.065) 48%, rgba(13, 24, 48, 0.44) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(24, 42, 76, 0.82) 0%, rgba(10, 18, 36, 0.88) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(220, 230, 245, 0.075) 0%, rgba(10, 17, 34, 0.56) 100%)",
      "--glass-well": "rgba(220, 230, 245, 0.045)",
      "--glass-hero": "linear-gradient(135deg, rgba(224, 238, 255, 0.22) 0%, rgba(75, 141, 255, 0.16) 48%, rgba(16, 29, 58, 0.46) 100%)",
      "--glass-border": "rgba(165, 198, 255, 0.24)",
      "--glass-highlight": "rgba(226, 239, 255, 0.36)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(220, 230, 245, 0.16) 0%, rgba(12, 22, 44, 0.64) 100%)",
      "--hero-wave-glow": "rgba(75, 141, 255, 0.36)",
      "--shadow-card": "0 14px 36px rgba(2, 6, 16, 0.42)",
      "--shadow-elevated": "0 24px 54px rgba(2, 5, 14, 0.6)",
      "--surface-input": "rgba(220, 230, 245, 0.055)",
      "--hero-gradient": "linear-gradient(135deg, #EEF4FF 0%, #BED4FF 44%, #5E95F5 82%, #D7E5FF 100%)",
      "--hero-border": "rgba(147, 197, 253, 0.4)",
      "--hero-ink": "#F4F8FF",
      "--hero-muted": "#BDD0EE",
      "--hero-chip-bg": "rgba(147, 197, 253, 0.18)",
      "--hero-chip-fg": "#EFF6FF",
      "--silver-ice": "#DCE6F5",
      "--silver-bright": "#F4F8FF",
      "--text-muted": "#92A6C6",
      "--border-grey": "rgba(165, 198, 255, 0.18)",
      "--border-subtle": "rgba(165, 198, 255, 0.1)",
      "--neon-blue": "#4B8DFF",
      "--neon-blue-hover": "#6DA4FF",
      "--neon-blue-ink": "#040914",
      "--neon-blue-soft": "rgba(75, 141, 255, 0.18)",
      "--neon-blue-border": "rgba(75, 141, 255, 0.44)",
      "--neon-blue-glow": "0 8px 24px rgba(75, 141, 255, 0.25)",
      "--accent-secondary": "#DCE6F5",
      "--positive": "#34D399",
      "--positive-soft": "rgba(52, 211, 153, 0.16)",
      "--danger": "#FB7185",
      "--danger-soft": "rgba(251, 113, 133, 0.17)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.16)",
      "--chart-income": "#4B8DFF",
      "--chart-expense": "#DCE6F5",
      "--chart-grid": "rgba(220, 230, 245, 0.11)",
      "--ring-track": "rgba(220, 230, 245, 0.14)",
      "--ambient-glow-1": "rgba(59, 130, 246, 0.36)",
      "--ambient-glow-2": "rgba(220, 230, 245, 0.2)",
      "--ambient-glow-3": "rgba(37, 99, 235, 0.26)"
    }
  },
  {
    id: "burgundy-velvet",
    code: "THEME 02",
    name: "Burgundy Velvet",
    subtitle: "Oxblood · Rose Champagne · Soft Ivory",
    description: "Deep oxblood-plum frosted glass infused with luminous rose-champagne reflections and warm ivory contrast.",
    swatches: ["#16070B", "#E7B8B2", "#F7EDE9", "#34141D"],
    chartColors: ["#E7B8B2", "#F7EDE9", "#F4728A", "#D39698", "#F7D4CF", "#9E787E", "#FDA4AF", "#73535A"],
    tokens: {
      "--bg-deep": "#16070B",
      "--bg-elevated": "#200C12",
      "--surface-charcoal": "#2B1119",
      "--surface-charcoal-2": "#381822",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(56, 24, 34, 0.94) 0%, rgba(42, 17, 25, 0.98) 60%, rgba(25, 9, 14, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(231, 184, 178, 0.095) 0%, rgba(28, 10, 16, 0.52) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(247, 237, 233, 0.09) 0%, rgba(231, 184, 178, 0.065) 48%, rgba(46, 16, 26, 0.44) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(64, 26, 38, 0.82) 0%, rgba(30, 12, 18, 0.88) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(231, 184, 178, 0.08) 0%, rgba(24, 9, 14, 0.58) 100%)",
      "--glass-well": "rgba(247, 237, 233, 0.045)",
      "--glass-hero": "linear-gradient(135deg, rgba(247, 237, 233, 0.21) 0%, rgba(231, 184, 178, 0.15) 48%, rgba(56, 20, 32, 0.48) 100%)",
      "--glass-border": "rgba(231, 184, 178, 0.25)",
      "--glass-highlight": "rgba(255, 236, 233, 0.34)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(231, 184, 178, 0.16) 0%, rgba(34, 14, 21, 0.65) 100%)",
      "--hero-wave-glow": "rgba(231, 184, 178, 0.34)",
      "--shadow-card": "0 14px 36px rgba(10, 2, 5, 0.44)",
      "--shadow-elevated": "0 24px 54px rgba(8, 2, 4, 0.6)",
      "--surface-input": "rgba(247, 237, 233, 0.055)",
      "--hero-gradient": "linear-gradient(135deg, #FDF6F4 0%, #E7B8B2 44%, #B56E72 82%, #F3D9D5 100%)",
      "--hero-border": "rgba(231, 184, 178, 0.4)",
      "--hero-ink": "#FCF5F3",
      "--hero-muted": "#DEC0C0",
      "--hero-chip-bg": "rgba(231, 184, 178, 0.2)",
      "--hero-chip-fg": "#FCE8E6",
      "--silver-ice": "#F7EDE9",
      "--silver-bright": "#FFF9F7",
      "--text-muted": "#BF9FA4",
      "--border-grey": "rgba(231, 184, 178, 0.2)",
      "--border-subtle": "rgba(231, 184, 178, 0.11)",
      "--neon-blue": "#E7B8B2",
      "--neon-blue-hover": "#F3CECA",
      "--neon-blue-ink": "#18080D",
      "--neon-blue-soft": "rgba(231, 184, 178, 0.18)",
      "--neon-blue-border": "rgba(231, 184, 178, 0.44)",
      "--neon-blue-glow": "0 8px 24px rgba(231, 184, 178, 0.22)",
      "--accent-secondary": "#F7EDE9",
      "--positive": "#4ADE9B",
      "--positive-soft": "rgba(74, 222, 155, 0.16)",
      "--danger": "#FF6B84",
      "--danger-soft": "rgba(255, 107, 132, 0.18)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.16)",
      "--chart-income": "#E7B8B2",
      "--chart-expense": "#F7EDE9",
      "--chart-grid": "rgba(247, 237, 233, 0.1)",
      "--ring-track": "rgba(247, 237, 233, 0.14)",
      "--ambient-glow-1": "rgba(196, 52, 86, 0.34)",
      "--ambient-glow-2": "rgba(231, 184, 178, 0.22)",
      "--ambient-glow-3": "rgba(136, 24, 58, 0.28)"
    }
  },
  {
    id: "titanium-pearl",
    code: "THEME 03",
    name: "Titanium Pearl",
    subtitle: "Graphite · Pearl White · Cool Lavender",
    description: "Refined architectural graphite glass brushed with pearl-white specular frost and cool lavender ambience.",
    swatches: ["#15171E", "#EDEFF6", "#B8AEF8", "#2B2F3D"],
    chartColors: ["#B8AEF8", "#EDEFF6", "#8B8CF8", "#CBD3E6", "#D9D2FF", "#7F8599", "#A5B4FC", "#5B6073"],
    tokens: {
      "--bg-deep": "#15171E",
      "--bg-elevated": "#1C1F29",
      "--surface-charcoal": "#262A36",
      "--surface-charcoal-2": "#313646",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(49, 54, 70, 0.94) 0%, rgba(38, 42, 54, 0.98) 60%, rgba(25, 28, 36, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(237, 239, 246, 0.115) 0%, rgba(28, 31, 41, 0.5) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(248, 249, 254, 0.125) 0%, rgba(184, 174, 248, 0.075) 48%, rgba(36, 40, 52, 0.38) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(58, 62, 82, 0.8) 0%, rgba(28, 31, 42, 0.86) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(237, 239, 246, 0.105) 0%, rgba(24, 27, 36, 0.56) 100%)",
      "--glass-well": "rgba(237, 239, 246, 0.055)",
      "--glass-hero": "linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0%, rgba(184, 174, 248, 0.15) 48%, rgba(44, 48, 64, 0.44) 100%)",
      "--glass-border": "rgba(220, 222, 246, 0.26)",
      "--glass-highlight": "rgba(255, 255, 255, 0.42)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(237, 239, 246, 0.19) 0%, rgba(32, 35, 48, 0.64) 100%)",
      "--hero-wave-glow": "rgba(184, 174, 248, 0.36)",
      "--shadow-card": "0 14px 36px rgba(6, 7, 12, 0.36)",
      "--shadow-elevated": "0 24px 54px rgba(5, 6, 10, 0.52)",
      "--surface-input": "rgba(237, 239, 246, 0.065)",
      "--hero-gradient": "linear-gradient(135deg, #FFFFFF 0%, #EDEFF6 45%, #B8AEF8 84%, #E6E3FD 100%)",
      "--hero-border": "rgba(237, 239, 246, 0.38)",
      "--hero-ink": "#FAFBFD",
      "--hero-muted": "#CBD0E2",
      "--hero-chip-bg": "rgba(184, 174, 248, 0.2)",
      "--hero-chip-fg": "#F2EFFF",
      "--silver-ice": "#EDEFF6",
      "--silver-bright": "#FFFFFF",
      "--text-muted": "#A2A6BA",
      "--border-grey": "rgba(218, 221, 242, 0.22)",
      "--border-subtle": "rgba(218, 221, 242, 0.12)",
      "--neon-blue": "#B8AEF8",
      "--neon-blue-hover": "#CEC7FC",
      "--neon-blue-ink": "#13141E",
      "--neon-blue-soft": "rgba(184, 174, 248, 0.19)",
      "--neon-blue-border": "rgba(184, 174, 248, 0.45)",
      "--neon-blue-glow": "0 8px 24px rgba(184, 174, 248, 0.22)",
      "--accent-secondary": "#EDEFF6",
      "--positive": "#4ADE9B",
      "--positive-soft": "rgba(74, 222, 155, 0.16)",
      "--danger": "#FB7185",
      "--danger-soft": "rgba(251, 113, 133, 0.17)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.16)",
      "--chart-income": "#B8AEF8",
      "--chart-expense": "#EDEFF6",
      "--chart-grid": "rgba(237, 239, 246, 0.12)",
      "--ring-track": "rgba(237, 239, 246, 0.16)",
      "--ambient-glow-1": "rgba(184, 174, 248, 0.34)",
      "--ambient-glow-2": "rgba(237, 239, 246, 0.22)",
      "--ambient-glow-3": "rgba(129, 140, 248, 0.26)"
    }
  },
  {
    id: "mocha-reserve",
    code: "THEME 04",
    name: "Mocha Reserve",
    subtitle: "Espresso · Copper · Cream",
    description: "Smoked espresso translucent glass warmed by burnished copper metallic accents and soft cream typography.",
    swatches: ["#120C09", "#D88C5A", "#F4E6D8", "#2B1D15"],
    chartColors: ["#D88C5A", "#F4E6D8", "#E6A678", "#C8B09C", "#F6D0B4", "#8D7767", "#B86B3E", "#6B574B"],
    tokens: {
      "--bg-deep": "#120C09",
      "--bg-elevated": "#1B120E",
      "--surface-charcoal": "#251913",
      "--surface-charcoal-2": "#31221A",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(49, 34, 26, 0.94) 0%, rgba(37, 25, 19, 0.98) 60%, rgba(22, 15, 11, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(216, 140, 90, 0.095) 0%, rgba(24, 16, 12, 0.52) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(244, 230, 216, 0.09) 0%, rgba(216, 140, 90, 0.065) 48%, rgba(38, 25, 18, 0.44) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(56, 38, 28, 0.82) 0%, rgba(26, 17, 13, 0.88) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(216, 140, 90, 0.08) 0%, rgba(21, 14, 10, 0.58) 100%)",
      "--glass-well": "rgba(244, 230, 216, 0.045)",
      "--glass-hero": "linear-gradient(135deg, rgba(244, 230, 216, 0.22) 0%, rgba(216, 140, 90, 0.15) 48%, rgba(44, 29, 21, 0.48) 100%)",
      "--glass-border": "rgba(216, 140, 90, 0.25)",
      "--glass-highlight": "rgba(250, 234, 218, 0.34)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(216, 140, 90, 0.16) 0%, rgba(29, 20, 15, 0.64) 100%)",
      "--hero-wave-glow": "rgba(216, 140, 90, 0.34)",
      "--shadow-card": "0 14px 36px rgba(8, 4, 2, 0.42)",
      "--shadow-elevated": "0 24px 54px rgba(6, 3, 1, 0.6)",
      "--surface-input": "rgba(244, 230, 216, 0.055)",
      "--hero-gradient": "linear-gradient(135deg, #FBF3EB 0%, #DFB392 44%, #A8643A 82%, #F1D3BD 100%)",
      "--hero-border": "rgba(216, 140, 90, 0.4)",
      "--hero-ink": "#FCF5EE",
      "--hero-muted": "#D8C2B1",
      "--hero-chip-bg": "rgba(216, 140, 90, 0.2)",
      "--hero-chip-fg": "#FCE4D2",
      "--silver-ice": "#F4E6D8",
      "--silver-bright": "#FFF8F2",
      "--text-muted": "#B49C8C",
      "--border-grey": "rgba(216, 140, 90, 0.2)",
      "--border-subtle": "rgba(216, 140, 90, 0.11)",
      "--neon-blue": "#D88C5A",
      "--neon-blue-hover": "#E8A679",
      "--neon-blue-ink": "#140B06",
      "--neon-blue-soft": "rgba(216, 140, 90, 0.19)",
      "--neon-blue-border": "rgba(216, 140, 90, 0.44)",
      "--neon-blue-glow": "0 8px 24px rgba(216, 140, 90, 0.24)",
      "--accent-secondary": "#F4E6D8",
      "--positive": "#4ADE9B",
      "--positive-soft": "rgba(74, 222, 155, 0.16)",
      "--danger": "#FB7185",
      "--danger-soft": "rgba(251, 113, 133, 0.17)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.16)",
      "--chart-income": "#D88C5A",
      "--chart-expense": "#F4E6D8",
      "--chart-grid": "rgba(244, 230, 216, 0.1)",
      "--ring-track": "rgba(244, 230, 216, 0.14)",
      "--ambient-glow-1": "rgba(216, 140, 90, 0.34)",
      "--ambient-glow-2": "rgba(244, 230, 216, 0.19)",
      "--ambient-glow-3": "rgba(168, 92, 48, 0.26)"
    }
  },
  {
    id: "amethyst-noir",
    code: "THEME 05",
    name: "Amethyst Noir",
    subtitle: "Deep Plum · Amethyst · Soft Silver",
    description: "Royal deep-plum translucent glass accented with luminous amethyst edges and cool soft-silver typography.",
    swatches: ["#11091A", "#B278FF", "#ECE8F5", "#27173B"],
    chartColors: ["#B278FF", "#ECE8F5", "#9354E8", "#C8B8EA", "#D1ADFF", "#84759C", "#E9D5FF", "#605375"],
    tokens: {
      "--bg-deep": "#11091A",
      "--bg-elevated": "#190E26",
      "--surface-charcoal": "#231434",
      "--surface-charcoal-2": "#2E1C43",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(46, 28, 67, 0.94) 0%, rgba(35, 20, 52, 0.98) 60%, rgba(20, 11, 31, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(178, 120, 255, 0.09) 0%, rgba(21, 12, 34, 0.52) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(236, 232, 245, 0.09) 0%, rgba(178, 120, 255, 0.07) 48%, rgba(34, 19, 52, 0.44) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(54, 32, 80, 0.82) 0%, rgba(22, 13, 34, 0.88) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(178, 120, 255, 0.08) 0%, rgba(19, 11, 30, 0.58) 100%)",
      "--glass-well": "rgba(236, 232, 245, 0.045)",
      "--glass-hero": "linear-gradient(135deg, rgba(236, 232, 245, 0.2) 0%, rgba(178, 120, 255, 0.16) 48%, rgba(39, 22, 60, 0.48) 100%)",
      "--glass-border": "rgba(178, 120, 255, 0.25)",
      "--glass-highlight": "rgba(241, 228, 255, 0.34)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(178, 120, 255, 0.16) 0%, rgba(25, 14, 38, 0.65) 100%)",
      "--hero-wave-glow": "rgba(178, 120, 255, 0.36)",
      "--shadow-card": "0 14px 36px rgba(6, 2, 12, 0.44)",
      "--shadow-elevated": "0 24px 54px rgba(5, 2, 10, 0.6)",
      "--surface-input": "rgba(236, 232, 245, 0.052)",
      "--hero-gradient": "linear-gradient(135deg, #F8F5FF 0%, #D3B8FF 44%, #8E52E0 82%, #E8D9FF 100%)",
      "--hero-border": "rgba(178, 120, 255, 0.4)",
      "--hero-ink": "#F9F7FD",
      "--hero-muted": "#CEBFE3",
      "--hero-chip-bg": "rgba(178, 120, 255, 0.2)",
      "--hero-chip-fg": "#EFE3FF",
      "--silver-ice": "#ECE8F5",
      "--silver-bright": "#FBF9FF",
      "--text-muted": "#A99BC0",
      "--border-grey": "rgba(178, 120, 255, 0.2)",
      "--border-subtle": "rgba(178, 120, 255, 0.11)",
      "--neon-blue": "#B278FF",
      "--neon-blue-hover": "#C89EFF",
      "--neon-blue-ink": "#0E0617",
      "--neon-blue-soft": "rgba(178, 120, 255, 0.19)",
      "--neon-blue-border": "rgba(178, 120, 255, 0.44)",
      "--neon-blue-glow": "0 8px 24px rgba(178, 120, 255, 0.24)",
      "--accent-secondary": "#ECE8F5",
      "--positive": "#34D399",
      "--positive-soft": "rgba(52, 211, 153, 0.16)",
      "--danger": "#FB7185",
      "--danger-soft": "rgba(251, 113, 133, 0.17)",
      "--warning": "#FBBF24",
      "--warning-soft": "rgba(251, 191, 36, 0.16)",
      "--chart-income": "#B278FF",
      "--chart-expense": "#ECE8F5",
      "--chart-grid": "rgba(236, 232, 245, 0.1)",
      "--ring-track": "rgba(236, 232, 245, 0.14)",
      "--ambient-glow-1": "rgba(178, 120, 255, 0.35)",
      "--ambient-glow-2": "rgba(236, 232, 245, 0.18)",
      "--ambient-glow-3": "rgba(126, 58, 242, 0.26)"
    }
  },
  {
    id: "obsidian-luxe",
    code: "THEME 06",
    name: "Obsidian Luxe",
    subtitle: "Smoked Black · Champagne Gold",
    description: "Private-banking smoked onyx glass with soft champagne-gold ambient refraction.",
    swatches: ["#060607", "#E6C15A", "#F3EFE6", "#1C1A15"],
    chartColors: ["#E6C15A", "#F3EFE6", "#C89F3D", "#9B9486", "#F7DF94", "#706A5E", "#D4AF37", "#585247"],
    tokens: {
      "--bg-deep": "#060607",
      "--bg-elevated": "#0E0D0B",
      "--surface-charcoal": "#151411",
      "--surface-charcoal-2": "#1F1D18",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(31, 29, 24, 0.95) 0%, rgba(21, 20, 17, 0.98) 60%, rgba(13, 12, 10, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(230, 193, 90, 0.075) 0%, rgba(16, 15, 12, 0.52) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(247, 243, 234, 0.08) 0%, rgba(230, 193, 90, 0.05) 48%, rgba(18, 17, 13, 0.45) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(35, 32, 24, 0.82) 0%, rgba(16, 15, 11, 0.88) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(230, 193, 90, 0.065) 0%, rgba(14, 13, 10, 0.58) 100%)",
      "--glass-well": "rgba(247, 243, 234, 0.04)",
      "--glass-hero": "linear-gradient(135deg, rgba(250, 240, 202, 0.2) 0%, rgba(230, 193, 90, 0.14) 48%, rgba(22, 20, 15, 0.48) 100%)",
      "--glass-border": "rgba(230, 193, 90, 0.22)",
      "--glass-highlight": "rgba(250, 240, 202, 0.32)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(230, 193, 90, 0.14) 0%, rgba(18, 16, 12, 0.64) 100%)",
      "--hero-wave-glow": "rgba(230, 193, 90, 0.34)",
      "--shadow-card": "0 14px 36px rgba(0, 0, 0, 0.4)",
      "--shadow-elevated": "0 24px 54px rgba(0, 0, 0, 0.58)",
      "--surface-input": "rgba(247, 243, 234, 0.048)",
      "--hero-gradient": "linear-gradient(135deg, #FAF0CA 0%, #E6C15A 44%, #AD872C 80%, #F1DC97 100%)",
      "--hero-border": "rgba(230, 193, 90, 0.38)",
      "--hero-ink": "#FAF5E8",
      "--hero-muted": "#D1C7AE",
      "--hero-chip-bg": "rgba(230, 193, 90, 0.18)",
      "--hero-chip-fg": "#F7DF94",
      "--silver-ice": "#EFEAE0",
      "--silver-bright": "#FAF6EE",
      "--text-muted": "#9E9688",
      "--border-grey": "rgba(230, 193, 90, 0.18)",
      "--border-subtle": "rgba(230, 193, 90, 0.1)",
      "--neon-blue": "#E6C15A",
      "--neon-blue-hover": "#F0D17B",
      "--neon-blue-ink": "#080603",
      "--neon-blue-soft": "rgba(230, 193, 90, 0.18)",
      "--neon-blue-border": "rgba(230, 193, 90, 0.42)",
      "--neon-blue-glow": "0 8px 24px rgba(230, 193, 90, 0.22)",
      "--accent-secondary": "#F3EFE6",
      "--positive": "#34D399",
      "--positive-soft": "rgba(52, 211, 153, 0.16)",
      "--danger": "#F87171",
      "--danger-soft": "rgba(248, 113, 113, 0.16)",
      "--warning": "#F59E0B",
      "--warning-soft": "rgba(245, 158, 11, 0.16)",
      "--chart-income": "#E6C15A",
      "--chart-expense": "#F3EFE6",
      "--chart-grid": "rgba(230, 193, 90, 0.1)",
      "--ring-track": "rgba(230, 193, 90, 0.13)",
      "--ambient-glow-1": "rgba(230, 193, 90, 0.3)",
      "--ambient-glow-2": "rgba(243, 239, 230, 0.15)",
      "--ambient-glow-3": "rgba(196, 151, 48, 0.22)"
    }
  },
  {
    id: "carbon-aurora",
    code: "THEME 07",
    name: "Carbon Aurora",
    subtitle: "Smoked Charcoal · Emerald Green · Crimson",
    description: "Green-tinted frosted charcoal glass floating over aurora emerald depth with Crimson outflow signals.",
    swatches: ["#101416", "#39FF9C", "#DC254B", "#20272A"],
    chartColors: ["#39FF9C", "#DC254B", "#E4ECE8", "#65D6AD", "#9EB3AA", "#B83B5E", "#52B788", "#7A8E86"],
    tokens: {
      "--bg-deep": "#101416",
      "--bg-elevated": "#161C1F",
      "--surface-charcoal": "#20272A",
      "--surface-charcoal-2": "#283135",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(35, 44, 48, 0.94) 0%, rgba(28, 35, 38, 0.98) 60%, rgba(19, 24, 27, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(57, 255, 156, 0.085) 0%, rgba(16, 22, 23, 0.52) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(228, 242, 236, 0.075) 0%, rgba(57, 255, 156, 0.065) 45%, rgba(22, 31, 32, 0.44) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(30, 48, 42, 0.8) 0%, rgba(16, 22, 24, 0.86) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(57, 255, 156, 0.075) 0%, rgba(16, 22, 23, 0.56) 100%)",
      "--glass-well": "rgba(228, 242, 236, 0.04)",
      "--glass-hero": "linear-gradient(135deg, rgba(57, 255, 156, 0.2) 0%, rgba(228, 236, 232, 0.08) 48%, rgba(20, 32, 29, 0.48) 100%)",
      "--glass-border": "rgba(57, 255, 156, 0.23)",
      "--glass-highlight": "rgba(128, 255, 191, 0.32)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(57, 255, 156, 0.15) 0%, rgba(18, 26, 26, 0.62) 100%)",
      "--hero-wave-glow": "rgba(57, 255, 156, 0.36)",
      "--shadow-card": "0 14px 36px rgba(4, 10, 8, 0.42)",
      "--shadow-elevated": "0 24px 54px rgba(3, 8, 6, 0.6)",
      "--surface-input": "rgba(228, 242, 236, 0.05)",
      "--hero-gradient": "linear-gradient(135deg, #273236 0%, #1C2427 48%, #131B1D 100%)",
      "--hero-border": "rgba(57, 255, 156, 0.36)",
      "--hero-ink": "#EFF7F3",
      "--hero-muted": "#A3BBB0",
      "--hero-chip-bg": "rgba(57, 255, 156, 0.16)",
      "--hero-chip-fg": "#5EFFAE",
      "--silver-ice": "#E4ECE8",
      "--silver-bright": "#F4FAF7",
      "--text-muted": "#95A69E",
      "--border-grey": "rgba(57, 255, 156, 0.18)",
      "--border-subtle": "rgba(57, 255, 156, 0.11)",
      "--neon-blue": "#39FF9C",
      "--neon-blue-hover": "#62FFB0",
      "--neon-blue-ink": "#07140D",
      "--neon-blue-soft": "rgba(57, 255, 156, 0.16)",
      "--neon-blue-border": "rgba(57, 255, 156, 0.4)",
      "--neon-blue-glow": "0 8px 22px rgba(57, 255, 156, 0.2)",
      "--accent-secondary": "#E4ECE8",
      "--positive": "#39FF9C",
      "--positive-soft": "rgba(57, 255, 156, 0.16)",
      "--danger": "#DC254B",
      "--danger-soft": "rgba(220, 37, 75, 0.19)",
      "--warning": "#F59E0B",
      "--warning-soft": "rgba(245, 158, 11, 0.17)",
      "--chart-income": "#39FF9C",
      "--chart-expense": "#DC254B",
      "--chart-grid": "rgba(228, 236, 232, 0.09)",
      "--ring-track": "rgba(228, 236, 232, 0.13)",
      "--ambient-glow-1": "rgba(57, 255, 156, 0.3)",
      "--ambient-glow-2": "rgba(220, 37, 75, 0.16)",
      "--ambient-glow-3": "rgba(32, 178, 116, 0.24)"
    }
  },
  {
    id: "lunar-chrome",
    code: "THEME 08",
    name: "Lunar Chrome",
    subtitle: "Charcoal Steel · Moonlight Silver Glass",
    description: "Private-banking silver-tinted translucent glass panels suspended over cool steel ambient depth.",
    swatches: ["#24272C", "#D9DEE5", "#F04452", "#353B43"],
    chartColors: ["#D9DEE5", "#8B94A0", "#F04452", "#BAC2CD", "#6C7480", "#E8EDF3", "#565E69", "#A7B0BC"],
    tokens: {
      "--bg-deep": "#24272C",
      "--bg-elevated": "#2B2F36",
      "--surface-charcoal": "#353B43",
      "--surface-charcoal-2": "#404751",
      "--surface-metallic-dark": "linear-gradient(160deg, rgba(59, 66, 75, 0.94) 0%, rgba(48, 53, 61, 0.98) 60%, rgba(39, 43, 49, 1) 100%)",
      "--surface-glass": "linear-gradient(180deg, rgba(217, 222, 229, 0.13) 0%, rgba(42, 46, 54, 0.5) 100%)",
      "--glass-surface": "linear-gradient(135deg, rgba(255, 255, 255, 0.135) 0%, rgba(217, 222, 229, 0.065) 48%, rgba(53, 59, 67, 0.32) 100%)",
      "--glass-surface-strong": "linear-gradient(145deg, rgba(78, 86, 98, 0.78) 0%, rgba(40, 44, 52, 0.84) 100%)",
      "--glass-rail": "linear-gradient(180deg, rgba(217, 222, 229, 0.115) 0%, rgba(38, 42, 49, 0.54) 100%)",
      "--glass-well": "rgba(255, 255, 255, 0.055)",
      "--glass-hero": "linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0%, rgba(217, 222, 229, 0.14) 48%, rgba(62, 68, 78, 0.42) 100%)",
      "--glass-border": "rgba(217, 222, 229, 0.26)",
      "--glass-highlight": "rgba(255, 255, 255, 0.42)",
      "--tabbar-glass": "linear-gradient(135deg, rgba(217, 222, 229, 0.2) 0%, rgba(46, 51, 60, 0.62) 100%)",
      "--hero-wave-glow": "rgba(217, 222, 229, 0.36)",
      "--shadow-card": "0 14px 36px rgba(10, 12, 16, 0.34)",
      "--shadow-elevated": "0 24px 52px rgba(8, 10, 14, 0.5)",
      "--surface-input": "rgba(255, 255, 255, 0.065)",
      "--hero-gradient": "linear-gradient(135deg, #F0F3F7 0%, #D9DEE5 45%, #B4BCC7 84%, #E3E7EE 100%)",
      "--hero-border": "rgba(255, 255, 255, 0.34)",
      "--hero-ink": "#F6F8FB",
      "--hero-muted": "#C8CFD8",
      "--hero-chip-bg": "rgba(255, 255, 255, 0.18)",
      "--hero-chip-fg": "#F6F8FB",
      "--silver-ice": "#E0E5EC",
      "--silver-bright": "#F7F9FB",
      "--text-muted": "#A3AAB4",
      "--border-grey": "rgba(217, 222, 229, 0.2)",
      "--border-subtle": "rgba(217, 222, 229, 0.12)",
      "--neon-blue": "#D9DEE5",
      "--neon-blue-hover": "#EEF1F5",
      "--neon-blue-ink": "#1B1E24",
      "--neon-blue-soft": "rgba(217, 222, 229, 0.18)",
      "--neon-blue-border": "rgba(217, 222, 229, 0.42)",
      "--neon-blue-glow": "0 8px 20px rgba(10, 12, 16, 0.26)",
      "--accent-secondary": "#969DA7",
      "--positive": "#5CE0B8",
      "--positive-soft": "rgba(92, 224, 184, 0.16)",
      "--danger": "#F04452",
      "--danger-soft": "rgba(240, 68, 82, 0.18)",
      "--warning": "#F5A623",
      "--warning-soft": "rgba(245, 166, 35, 0.17)",
      "--chart-income": "#D9DEE5",
      "--chart-expense": "#8B94A0",
      "--chart-grid": "rgba(217, 222, 229, 0.13)",
      "--ring-track": "rgba(217, 222, 229, 0.16)",
      "--ambient-glow-1": "rgba(217, 222, 229, 0.34)",
      "--ambient-glow-2": "rgba(240, 68, 82, 0.12)",
      "--ambient-glow-3": "rgba(148, 163, 184, 0.28)"
    }
  }
];

const THEME_MAP = new Map<string, ThemeDefinition>(THEMES.map((t) => [t.id, t]));

const LEGACY_THEME_MAP: Record<string, ThemeId> = {
  "cyber-silver": "midnight-sapphire",
  "arctic-frost": "titanium-pearl",
  "neon-black": "amethyst-noir",
  "midnight-coral": "burgundy-velvet",
  "sand-luxe": "mocha-reserve",
  "light": DEFAULT_THEME_ID,
  "dark": DEFAULT_THEME_ID
};

export function isThemeId(value?: string | null): value is ThemeId {
  return Boolean(value && THEME_MAP.has(value.trim().toLowerCase()));
}

export function resolveThemeId(value?: string | null): ThemeId {
  if (!value) return DEFAULT_THEME_ID;
  const normalized = value.trim().toLowerCase();
  if (THEME_MAP.has(normalized)) {
    return normalized as ThemeId;
  }
  if (normalized in LEGACY_THEME_MAP) {
    return LEGACY_THEME_MAP[normalized];
  }
  return DEFAULT_THEME_ID;
}

export function getThemeDefinition(id?: string | null): ThemeDefinition {
  return THEME_MAP.get(resolveThemeId(id)) || THEMES[0];
}
