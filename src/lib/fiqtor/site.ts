import raw from "@/data/fiqtor.json";
import type { Lang, LText, SiteData } from "@/types/fiqtor";

export const site = raw as unknown as SiteData;

export function pick(value: LText | undefined, lang: Lang): string {
  if (!value) return "";
  return value[lang] || value.en;
}

export function tr(lang: Lang, en: string, id: string, zh: string): string {
  return lang === "zh" ? zh || en : lang === "en" ? en : id;
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatWhatsApp(wa: string): string {
  const digits = wa.replace(/\D/g, "");
  if (!digits) return wa;
  const local = digits.startsWith("62") ? digits.slice(2) : digits;
  if (local.length <= 3) return `+62 ${local}`;
  const a = local.slice(0, 3);
  const b = local.slice(3, 7);
  const c = local.slice(7);
  return c ? `+62 ${a}-${b}-${c}` : `+62 ${a}-${b}`;
}

export function whatsappUrl(lang: Lang, topic?: string): string {
  const n =
    lang === "zh"
      ? `你好 ${site.name}，我想咨询一个项目合作`
      : lang === "id"
        ? `Halo ${site.name}, saya mau diskusi proyek`
        : `Hi ${site.name}, I'd like to discuss a project`;
  const r = topic
    ? lang === "zh"
      ? `${n} — ${topic}。我的具体需求如下：`
      : lang === "id"
        ? `${n}: ${topic}. Kira-kira begini kebutuhannya:`
        : `${n} — ${topic}. Here is what I have in mind:`
    : lang === "zh"
      ? `${n}。我的具体需求如下：`
      : lang === "id"
        ? `${n}. Kira-kira begini kebutuhannya:`
        : `${n}. Here is what I have in mind:`;
  return `https://wa.me/${site.wa}?text=${encodeURIComponent(r)}`;
}

const idMonths = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatDate(date: string, lang: Lang): string {
  if (lang === "en" || !date) return date;
  const m = date.match(/^([A-Za-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return date;
  const idx = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ].indexOf(m[1].toLowerCase());
  if (idx === -1) return date;
  return lang === "zh" ? `${m[2]}年 ${idx + 1}月` : `${idMonths[idx]} ${m[2]}`;
}

export function truncateSentence(text: string, max = 190): string {
  const m = text.match(/^(.+?[.!?])(\s|$)/);
  const n = m ? m[1] : text;
  return n.length > max ? n.slice(0, max - 3).trimEnd() + "…" : n;
}

export function firstSentence(text: string): string {
  const m = text.match(/^(.+?[.!?])(\s|$)/);
  return m ? m[1] : text;
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
