import { Lang } from "../types";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatNumber(value: number | string, lang: Lang): string {
  const str = typeof value === "number" ? value.toLocaleString("en-US") : value;
  return lang === "bn" ? toBnDigits(str) : str;
}

export function formatCurrency(amount: number, lang: Lang): string {
  const formatted = Math.round(amount).toLocaleString("en-US");
  return `৳${lang === "bn" ? toBnDigits(formatted) : formatted}`;
}

export function formatDate(isoOrDate: string, lang: Lang): string {
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;

  const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthsBn = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];

  const day = date.getDate();
  const month = lang === "bn" ? monthsBn[date.getMonth()] : monthsEn[date.getMonth()];
  const year = date.getFullYear();
  const out = `${day} ${month} ${year}`;
  return lang === "bn" ? toBnDigits(out) : out;
}

export function formatTime(isoOrTime: string, lang: Lang): string {
  let hours = 0;
  let minutes = 0;
  if (/^\d{1,2}:\d{2}$/.test(isoOrTime)) {
    const [h, m] = isoOrTime.split(":").map(Number);
    hours = h;
    minutes = m;
  } else {
    const date = new Date(isoOrTime);
    if (Number.isNaN(date.getTime())) return isoOrTime;
    hours = date.getHours();
    minutes = date.getMinutes();
  }
  const periodEn = hours >= 12 ? "PM" : "AM";
  const periodBn = hours >= 12 ? "অপরাহ্ণ" : "পূর্বাহ্ণ";
  const h12 = hours % 12 || 12;
  const minStr = String(minutes).padStart(2, "0");
  const base = `${h12}:${minStr}`;
  return lang === "bn" ? `${toBnDigits(base)} ${periodBn}` : `${base} ${periodEn}`;
}

export function formatDateTime(iso: string, lang: Lang): string {
  return `${formatDate(iso, lang)} · ${formatTime(iso, lang)}`;
}

export function formatRelativeTime(iso: string, lang: Lang): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) {
    return lang === "bn" ? `${toBnDigits(mins)} মিনিট আগে` : `${mins} min ago`;
  }
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) {
    return lang === "bn" ? `${toBnDigits(hrs)} ঘণ্টা আগে` : `${hrs} hr ago`;
  }
  const days = Math.floor(hrs / 24);
  return lang === "bn" ? `${toBnDigits(days)} দিন আগে` : `${days}d ago`;
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function isValidBdPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, "");
  return /^(\+?88)?01[3-9]\d{8}$/.test(cleaned);
}
