const LOCALE_FOR_CURRENCY: Record<string, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB"
};

export const money = (value: number, currency = "INR") => {
  const code = currency || "INR";
  const locale = LOCALE_FOR_CURRENCY[code] || "en-IN";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(Number.isFinite(value) ? value : 0);
};

export const compactMoney = (value: number, currency = "INR") => {
  const code = currency || "INR";
  const locale = LOCALE_FOR_CURRENCY[code] || "en-IN";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    notation: "compact",
    maximumFractionDigits: 1
  }).format(Number.isFinite(value) ? value : 0);
};

export const shortDate = (value: string) => {
  if (!value) return "";
  const isoDate = value.includes("T") ? value : `${value}T00:00:00`;
  return new Date(isoDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};

export const formatDateTime = (value: string) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
};

export function getInitials(name?: string) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
