"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
} from "react";
import { usePathname } from "next/navigation";
import techIconsRaw from "@/data/tech-icons.json";
import { useLanguage } from "./providers";
import type { Lang } from "@/types/fiqtor";

interface TechDef {
  t: string;
  vb?: string;
  min?: number;
  d: string[];
}

const TECH_DEFS = techIconsRaw as unknown as Record<string, TechDef>;

const TECH_KEYS: Record<string, string> = {
  TypeScript: "ts",
  JavaScript: "js",
  React: "react",
  "Next.js": "next",
  "Tailwind CSS": "tailwind",
  "Node.js": "node",
  Express: "express",
  Laravel: "laravel",
  PHP: "php",
  Python: "python",
  PostgreSQL: "postgres",
  MySQL: "mysql",
  Docker: "docker",
  AWS: "aws",
  OpenAI: "openai",
  Gemini: "gemini",
  n8n: "n8n",
  "Three.js": "three",
};

const maskCache = new Map<string, string>();

function maskFor(key: string): string {
  const cached = maskCache.get(key);
  if (cached) return cached;
  const def = TECH_DEFS[key];
  if (!def) return "";
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${def.vb ?? "0 0 24 24"}'>` +
    def.d.map((d) => `<path d="${d}"/>`).join("") +
    `</svg>`;
  // Encode only special characters, keep the data URI readable like the source.
  const encoded = svg.replace(/[<>"#%]/g, (ch) =>
    ch === "<" ? "%3C" : ch === ">" ? "%3E" : ch === "#" ? "%23" : ch === '"' ? "%22" : "%25",
  );
  const url = `url("data:image/svg+xml,${encoded}")`;
  maskCache.set(key, url);
  return url;
}

export function TechIcon({ tech, size = 16 }: { tech: string; size?: number }) {
  const key = TECH_KEYS[tech];
  const def = key ? TECH_DEFS[key] : undefined;
  if (!def) {
    return (
      <svg
        className="sk-lg sk-gen"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="4.5" y="4.5" width="15" height="15" rx="4" strokeDasharray="3 2.6" />
      </svg>
    );
  }
  const px = Math.max(size, def.min ?? 0);
  const mask = maskFor(key);
  return (
    <i
      className="sk-lg"
      style={{ WebkitMaskImage: mask, maskImage: mask, width: px, height: px }}
      title={def.t}
      aria-hidden="true"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Scroll reveal observer (global)                                     */
/* ------------------------------------------------------------------ */

export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      root.classList.add("rm");
      document.querySelectorAll<HTMLElement>(".rv").forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, idx) => {
            const el = e.target as HTMLElement;
            el.style.setProperty("--d", (idx * 0.09).toFixed(2) + "s");
            el.classList.add("in");
            io.unobserve(el);
          });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const scan = () => {
      document.querySelectorAll<HTMLElement>(".rv:not(.in)").forEach((el) => io.observe(el));
    };
    scan();
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}

/* ------------------------------------------------------------------ */
/* Split title (char-by-char reveal)                                   */
/* ------------------------------------------------------------------ */

function usePrefersReduced(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function SplitTitle({
  text,
  as: Tag = "h2",
  className = "",
}: {
  text: string;
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReduced();
  const [state, setState] = useState<{ in: boolean; done: boolean }>({ in: false, done: false });

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setState((s) => (s.in ? s : { in: true, done: false }));
            io.disconnect();
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const chars = useMemo(() => Array.from(text.replace(/\s+/g, " ")).length, [text]);

  useEffect(() => {
    if (!state.in) return;
    const t = setTimeout(
      () => setState((s) => (s.done ? s : { ...s, done: true })),
      1000 + chars * 22,
    );
    return () => clearTimeout(t);
  }, [state.in, chars]);

  useEffect(() => {
    if (!state.done || !window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    const el = ref.current;
    if (!el) return;
    let raf = false;
    const onMove = (ev: PointerEvent) => {
      if (raf) return;
      raf = true;
      requestAnimationFrame(() => {
        raf = false;
        const rect = el.getBoundingClientRect();
        const cs = el.querySelectorAll<HTMLElement>(".tc");
        if (
          ev.clientX < rect.left - 180 ||
          ev.clientX > rect.right + 180 ||
          ev.clientY < rect.top - 180 ||
          ev.clientY > rect.bottom + 180
        ) {
          cs.forEach((c) => c.style.setProperty("--f", "0"));
          return;
        }
        cs.forEach((c) => {
          const r = c.getBoundingClientRect();
          const dx = ev.clientX - (r.left + r.width / 2);
          const dy = ev.clientY - (r.top + r.height / 2);
          c.style.setProperty("--f", Math.max(0, 1 - Math.hypot(dx, dy) / 150).toFixed(2));
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [state.done]);

  const cls = ["tt", state.in || reduced ? "in" : "", state.done || reduced ? "done" : "", className]
    .filter(Boolean)
    .join(" ");

  const parts = useMemo(() => {
    const tokens = text.trim().replace(/\s+/g, " ").split(/(\s+)/).filter(Boolean);
    const out: { tok: string; start: number; space: boolean }[] = [];
    let offset = 0;
    tokens.forEach((tok) => {
      if (/^\s+$/.test(tok)) {
        out.push({ tok, start: offset, space: true });
        return;
      }
      out.push({ tok, start: offset, space: false });
      offset += Array.from(tok).length;
    });
    return out;
  }, [text]);

  const setRef = useCallback((node: HTMLElement | null) => {
    ref.current = node;
  }, []);

  return (
    <Tag ref={setRef} className={cls} aria-label={text.trim()}>
      {parts.map(({ tok, start, space }, idx) =>
        space ? (
          <span key={`s${idx}`}> </span>
        ) : (
          <span className="tw" aria-hidden="true" key={`${tok}-${start}-${idx}`}>
            {Array.from(tok).map((ch, i) => (
              <span className="tc" style={{ "--i": start + i } as CSSProperties} key={i}>
                {ch}
              </span>
            ))}
          </span>
        ),
      )}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Count up                                                            */
/* ------------------------------------------------------------------ */

export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(0);
  const reduced = usePrefersReduced();

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 1500);
          setDisplay(Math.round(value * (1 - (1 - p) ** 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value, reduced]);

  return (
    <span ref={ref} className="countup">
      {reduced ? value : display}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Live time (WIB)                                                     */
/* ------------------------------------------------------------------ */

export function LiveTime({ tz, label }: { tz: string; label: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const compute = () =>
      new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: tz,
      })
        .format(new Date())
        .replace(".", ":") +
      " " +
      label;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(compute());
    const t = setInterval(() => setText(compute()), 15000);
    return () => clearInterval(t);
  }, [tz, label]);
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <title>{text}</title>
    </svg>
  );
}

export function useLiveTime(tz: string, label: string): string {
  const [text, setText] = useState("");
  useEffect(() => {
    const compute = () =>
      new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: tz,
      })
        .format(new Date())
        .replace(".", ":") +
      " " +
      label;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(compute());
    const t = setInterval(() => setText(compute()), 15000);
    return () => clearInterval(t);
  }, [tz, label]);
  return text || `${label}`;
}

export function useLangTriple() {
  const { lang } = useLanguage();
  const t = useCallback(
    (en: string, id: string, zh: string) => (lang === "zh" ? zh || en : lang === "en" ? en : id),
    [lang],
  );
  return { lang, t };
}

export type TriFn = (en: string, id: string, zh: string) => string;

export function languageName(lang: Lang): string {
  return lang.toUpperCase();
}
