"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { site, pick } from "@/lib/fiqtor/site";
import type { Cert, Lang, LText, Project } from "@/types/fiqtor";

/* ------------------------------------------------------------------ */
/* Language                                                            */
/* ------------------------------------------------------------------ */

interface LanguageValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);
const LANG_KEY = "portfolio.lang";

function readInitialLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const url = new URL(window.location.href);
    const q = url.searchParams.get("lang");
    if (q === "en" || q === "id" || q === "zh") return q;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "id" || saved === "zh") return saved;
  } catch {
    /* ignore */
  }
  return "en";
}

function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const initial = readInitialLang();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(initial);
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = next;
    try {
      const url = new URL(window.location.href);
      if (next === "en") url.searchParams.delete("lang");
      else url.searchParams.set("lang", next);
      const q = url.searchParams.toString();
      window.history.replaceState(
        window.history.state,
        "",
        url.pathname + (q ? `?${q}` : "") + url.hash,
      );
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggle = useCallback(
    () => setLang(lang === "en" ? "id" : lang === "id" ? "zh" : "en"),
    [lang, setLang],
  );

  const value = useMemo(
    () => ({ lang, setLang, toggle }),
    [lang, setLang, toggle],
  );
  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside AppProviders");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

type Theme = "dark" | "light";

interface ThemeValue {
  theme: Theme;
  toggle: (e?: unknown) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);
const THEME_KEY = "portfolio.theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", theme === "dark" ? "#000000" : "#ffffff"));
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    let initial: Theme = "dark";
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") initial = saved;
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(initial);
    applyTheme(initial);
  }, []);

  const toggle = useCallback((e?: unknown) => {
    const apply = () => {
      setTheme((prev) => {
        const next: Theme = prev === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch {
          /* ignore */
        }
        return next;
      });
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) {
      apply();
      return;
    }
    const el = e as { currentTarget?: HTMLElement } | undefined;
    const target = el?.currentTarget;
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    if (target && typeof target.getBoundingClientRect === "function") {
      const r = target.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
    }
    const radius = Math.hypot(
      Math.max(cx, window.innerWidth - cx),
      Math.max(cy, window.innerHeight - cy),
    );
    const root = document.documentElement;
    root.classList.add("theme-bloom-active");
    const vt = document.startViewTransition(() => {
      flushSync(apply);
    });
    vt.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${cx}px ${cy}px)`,
              `circle(${radius}px at ${cx}px ${cy}px)`,
            ],
          },
          {
            duration: 500,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
    vt.finished.finally(() => root.classList.remove("theme-bloom-active"));
  }, []);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside AppProviders");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* UI (toasts, clipboard)                                              */
/* ------------------------------------------------------------------ */

interface Toast {
  id: number;
  msg: string;
}

interface UIValue {
  toast: (msg: string) => void;
  copy: (text: string, msg?: string) => Promise<void>;
}

const UIContext = createContext<UIValue | null>(null);

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    /* fallback below */
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.cssText = "position:fixed;opacity:0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
  } catch {
    /* ignore */
  }
  ta.remove();
}

function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const timers = useRef<number[]>([]);

  const toast = useCallback((msg: string) => {
    const id = ++seq.current;
    setToasts((prev) => [...prev, { id, msg }]);
    const t = window.setTimeout(
      () => setToasts((prev) => prev.filter((x) => x.id !== id)),
      2400,
    );
    timers.current.push(t);
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach((t) => clearTimeout(t));
    },
    [],
  );

  const copy = useCallback(
    async (text: string, msg?: string) => {
      await copyText(text);
      toast(msg || "Copied to clipboard");
    },
    [toast],
  );

  const value = useMemo(() => ({ toast, copy }), [toast, copy]);
  return (
    <UIContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div className="toast on" role="status" key={t.id}>
            {t.msg}
          </div>
        ))}
      </div>
    </UIContext.Provider>
  );
}

export function useUI(): UIValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside AppProviders");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Catalog (project / certificate modal)                               */
/* ------------------------------------------------------------------ */

export type CatalogType = "project" | "cert";

export interface CatalogTarget {
  type: CatalogType;
  i: number;
}

export interface CatalogEntry extends CatalogTarget {
  id: string;
}

interface CatalogValue {
  cur: CatalogTarget | null;
  list: (Project | Cert)[];
  open: (type: CatalogType, i: number, list?: (Project | Cert)[]) => void;
  openFromCard: (
    type: CatalogType,
    i: number,
    id: string,
    list?: (Project | Cert)[],
  ) => void;
  close: () => void;
  step: (delta: number) => void;
  openEntry: (entry: CatalogEntry) => void;
}

const CatalogContext = createContext<CatalogValue | null>(null);

function CatalogProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [cur, setCur] = useState<CatalogTarget | null>(null);
  const [list, setList] = useState<(Project | Cert)[]>([]);
  const pushed = useRef(false);

  const open = useCallback((type: CatalogType, i: number, custom?: (Project | Cert)[]) => {
    setList(custom ?? (type === "project" ? site.projects : site.certs));
    setCur({ type, i });
    document.body.classList.add("nosc");
  }, []);

  const close = useCallback(() => {
    setCur(null);
    document.body.classList.remove("nosc");
    pushed.current = false;
    try {
      if (window.location.hash) {
        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname + window.location.search,
        );
      }
    } catch {
      /* ignore */
    }
  }, []);

  const openFromCard = useCallback(
    (type: CatalogType, i: number, id: string, custom?: (Project | Cert)[]) => {
      if (!pushed.current) {
        pushed.current = true;
        try {
          window.history.pushState({ catalog: true }, "", "#" + id);
        } catch {
          /* ignore */
        }
      }
      open(type, i, custom);
    },
    [open],
  );

  const step = useCallback(
    (delta: number) => {
      setCur((prev) => {
        if (!prev) return prev;
        const arr =
          list.length > 0
            ? list
            : prev.type === "project"
              ? site.projects
              : site.certs;
        const n = arr.length;
        const nextI = (prev.i + delta + n) % n;
        const entry = arr[nextI];
        if (entry && "id" in entry) {
          try {
            if (window.location.hash) {
              window.history.replaceState(
                window.history.state,
                "",
                "#" + entry.id,
              );
            }
          } catch {
            /* ignore */
          }
        }
        return { ...prev, i: nextI };
      });
    },
    [list],
  );

  const openEntry = useCallback(
    ({ type, i, id }: CatalogEntry) => {
      openFromCard(type, i, id);
    },
    [openFromCard],
  );

  // Deep links: /projects#<id>, /certificates#<id>, and hash / popstate changes
  useEffect(() => {
    const resolve = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash) {
        if (pushed.current) {
          pushed.current = false;
          close();
        }
        return;
      }
      const pi = site.projects.findIndex((p) => p.id === hash);
      if (pi > -1) {
        open("project", pi, site.projects);
        pushed.current = false;
        return;
      }
      const ci = site.certs.findIndex((c) => c.id === hash);
      if (ci > -1) {
        open("cert", ci, site.certs);
        pushed.current = false;
      }
    };
    resolve();
    const onPop = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (!hash && pushed.current) {
        pushed.current = false;
        close();
      } else if (hash) {
        resolve();
      }
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onPop);
    };
  }, [open, close, pathname]);

  const value = useMemo(
    () => ({ cur, list, open, openFromCard, close, step, openEntry }),
    [cur, list, open, openFromCard, close, step, openEntry],
  );
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside AppProviders");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Currency                                                            */
/* ------------------------------------------------------------------ */

export interface CurrencyDef {
  code: string;
  symbol: string;
  name: string;
  country: string;
}

export const CURRENCIES: CurrencyDef[] = [
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah", country: "Indonesia" },
  { code: "USD", symbol: "$", name: "US Dollar", country: "United States" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan", country: "China" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", country: "Singapore" },
  { code: "EUR", symbol: "€", name: "Euro", country: "European Union" },
  { code: "GBP", symbol: "£", name: "British Pound", country: "United Kingdom" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", country: "Australia" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", country: "Japan" },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit", country: "Malaysia" },
];

const FALLBACK_RATES: Record<string, number> = {
  IDR: 1,
  USD: 0.000062,
  CNY: 0.00045,
  SGD: 0.000083,
  EUR: 0.000057,
  GBP: 0.000049,
  AUD: 0.000095,
  JPY: 0.0094,
  MYR: 0.00028,
};

const CUR_KEY = "portfolio.currency";

interface CurrencyValue {
  currency: string;
  setCurrency: (code: string) => void;
  formatPrice: (amountIDR: number, suffix?: LText) => string;
}

const CurrencyContext = createContext<CurrencyValue | null>(null);

function CurrencyProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const [saved, setSaved] = useState<string | null>(null);
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const requested = useRef(false);

  useEffect(() => {
    try {
      const v = localStorage.getItem(CUR_KEY);
      if (v && CURRENCIES.some((c) => c.code === v)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSaved(v);
      }
    } catch {
      /* ignore */
    }
    if (requested.current) return;
    requested.current = true;
    fetch("https://open.er-api.com/v6/latest/IDR")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { rates?: Record<string, number> } | null) => {
        if (data?.rates) setRates((prev) => ({ ...prev, ...data.rates }));
      })
      .catch(() => {});
  }, []);

  const currency = saved ?? (lang === "zh" ? "CNY" : lang === "id" ? "IDR" : "USD");

  const setCurrency = useCallback((code: string) => {
    setSaved(code);
    try {
      localStorage.setItem(CUR_KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  const formatPrice = useCallback(
    (amountIDR: number, suffix?: LText) => {
      const r = amountIDR * (rates[currency] || FALLBACK_RATES[currency] || 1);
      let out = "";
      if (currency === "IDR") {
        out = `Rp ${Math.round(amountIDR).toLocaleString("id-ID")}`;
      } else if (currency === "JPY") {
        out = `¥${Math.round(r).toLocaleString("ja-JP")}`;
      } else {
        const v = r >= 100 ? Math.round(r) : Math.round(r * 10) / 10;
        const sym = CURRENCIES.find((c) => c.code === currency)?.symbol || currency;
        out = `${sym}${v.toLocaleString("en-US")}`;
      }
      const prefix = lang === "zh" ? "起价 " : lang === "id" ? "Mulai " : "From ";
      const tail = suffix ? pick(suffix, lang) : "";
      return `${prefix}${out}${tail}`;
    },
    [currency, rates, lang],
  );

  const value = useMemo(
    () => ({ currency, setCurrency, formatPrice }),
    [currency, setCurrency, formatPrice],
  );
  return (
    <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside AppProviders");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Combined provider                                                   */
/* ------------------------------------------------------------------ */

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <UIProvider>
          <CurrencyProvider>
            <CatalogProvider>{children}</CatalogProvider>
          </CurrencyProvider>
        </UIProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
