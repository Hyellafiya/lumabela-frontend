import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const uid = (prefix = "id") =>
  `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;

/** Money is stored as integer minor units (kobo / cents), per the Lumabela blueprint. */
export function formatMoney(minor: number, currency = "NGN") {
  const value = minor / 100;
  try {
    return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: value % 1 === 0 ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toLocaleString()}`;
  }
}

export function compactNumber(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 48);
}

const DAY = 86400000;
export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(iso).toLocaleDateString("en-GB", opts);
}
export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
export function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const abs = Math.abs(diff);
  const future = diff < 0;
  const fmt = (v: number, u: string) => (future ? `in ${v}${u}` : `${v}${u} ago`);
  if (abs < 60000) return "just now";
  if (abs < 3600000) return fmt(Math.round(abs / 60000), "m");
  if (abs < DAY) return fmt(Math.round(abs / 3600000), "h");
  if (abs < DAY * 30) return fmt(Math.round(abs / DAY), "d");
  return formatDate(iso);
}
export const daysFromNow = (d: number, hour = 10, minute = 0) => {
  const t = new Date();
  t.setDate(t.getDate() + d);
  t.setHours(hour, minute, 0, 0);
  return t.toISOString();
};

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Whole days until an ISO date (negative when in the past). */
export const daysUntil = (iso: string) => Math.ceil((+new Date(iso) - Date.now()) / 86400000);
