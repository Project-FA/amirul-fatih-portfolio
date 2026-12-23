"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { pick, site, whatsappUrl } from "@/lib/fiqtor/site";
import type { Lang } from "@/types/fiqtor";
import { Icon } from "./icons";
import { useLanguage, useTheme, useUI, useLiveTime } from "./hooks";

const NAV = [
  { to: "/", label: { en: "Home", id: "Beranda", zh: "首页" } },
  { to: "/projects", label: { en: "Projects", id: "Proyek", zh: "项目" } },
  { to: "/career", label: { en: "Career", id: "Karier", zh: "经历" } },
  {
    to: "/certificates",
    label: { en: "Certificates", id: "Sertifikat", zh: "证书" },
  },
  { to: "/contact", label: { en: "Contact", id: "Kontak", zh: "联系" } },
] as const;

function BrandMark({ size = 26, mark = false }: { size?: number; mark?: boolean }) {
  return (
    <>
      {mark && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="logo brand-mark"
          src="/img/brand-mark.png"
          width={size}
          height={size}
          alt={`${site.name} Brand Mark`}
          decoding="async"
          draggable={false}
        />
      )}
      <span className="brand-txt">{site.alias.toUpperCase()}</span>
    </>
  );
}

export function LangSwitch() {
  const { lang, setLang } = useLanguage();
  const opts: { code: Lang; label: string; aria: string }[] = [
    { code: "en", label: "EN", aria: "Switch language to English" },
    { code: "id", label: "ID", aria: "Ganti bahasa ke Indonesia" },
    { code: "zh", label: "中文", aria: "切换至中文" },
  ];
  return (
    <div className="lang-sw" role="group" aria-label="Language / Bahasa / 语言">
      {opts.map((o) => (
        <button
          type="button"
          key={o.code}
          className={lang === o.code ? "on" : ""}
          aria-pressed={lang === o.code}
          aria-label={o.aria}
          onClick={() => setLang(o.code)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ThemeSwitch({ compact = false }: { compact?: boolean }) {
  const { theme, toggle } = useTheme();
  const { lang } = useLanguage();
  const dark = theme === "dark";
  const label = dark
    ? lang === "zh"
      ? "切换到浅色主题"
      : lang === "en"
        ? "Switch to light theme"
        : "Ganti ke tema terang"
    : lang === "zh"
      ? "切换到深色主题"
      : lang === "en"
        ? "Switch to dark theme"
        : "Ganti ke tema gelap";
  return (
    <button
      type="button"
      className={`theme-sw${compact ? " compact" : ""}`}
      onClick={(e) => toggle(e)}
      aria-label={label}
      title={label}
      aria-pressed={!dark}
    >
      <span className="sr">{label}</span>
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
          </>
        ) : (
          <path d="M20 14.2A8.4 8.4 0 0 1 9.8 4a8.5 8.5 0 1 0 10.2 10.2z" />
        )}
      </svg>
    </button>
  );
}

export function Nav() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const navRef = useRef<HTMLElement | null>(null);
  const pillRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > lastY.current && y > 320 && !open);
      lastY.current = y;
      const p = document.querySelector<HTMLElement>(".progress");
      if (p) {
        p.style.transform = `scaleX(${
          y / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        })`;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    document.body.classList.toggle("nosc", open);
    return () => document.body.classList.remove("nosc");
  }, [open]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 901px)");
    const on = () => mq.matches && setOpen(false);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const movePill = useCallback((el: HTMLElement | null) => {
    const pill = pillRef.current;
    if (!pill) return;
    if (!el || el.offsetWidth === 0) {
      pill.style.opacity = "0";
      pill.style.width = "0px";
      return;
    }
    pill.style.left = `${el.offsetLeft}px`;
    pill.style.width = `${el.offsetWidth}px`;
    requestAnimationFrame(() => {
      if (pillRef.current === pill) pill.style.opacity = "1";
    });
  }, []);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const sync = () => movePill(nav.querySelector<HTMLElement>("a.on"));
    sync();
    const raf = requestAnimationFrame(() => {
      sync();
      requestAnimationFrame(sync);
    });
    const timer = window.setTimeout(sync, 120);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [pathname, lang, movePill]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => movePill(nav.querySelector<HTMLElement>("a.on")))
        : null;
    ro?.observe(nav);
    const onResize = () => movePill(nav.querySelector<HTMLElement>("a.on"));
    window.addEventListener("resize", onResize);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [movePill]);

  const label = (l: { en: string; id: string; zh: string }) => l[lang] || l.en;
  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/");

  return (
    <>
      <header
        className={`nav${scrolled ? " sc" : ""}`}
        style={{ transform: hidden ? "translateY(-110%)" : undefined }}
      >
        <Link className="brand" href="/" aria-label={`${site.name} — home`}>
          <BrandMark size={26} />
        </Link>
        <nav
          className="links"
          aria-label="Primary navigation"
          ref={navRef}
          onPointerLeave={() => movePill(navRef.current?.querySelector("a.on") ?? null)}
        >
          <i className="pill" ref={pillRef} />
          {NAV.map((item) => (
            <Link
              key={item.to}
              href={item.to}
              className={isActive(item.to) ? "on" : ""}
              onPointerEnter={(e) => movePill(e.currentTarget)}
              onFocus={(e) => movePill(e.currentTarget)}
            >
              {label(item.label)}
            </Link>
          ))}
        </nav>
        <div className="nav-r">
          <LangSwitch />
          <ThemeSwitch />
          <Link className="nav-cta" href="/contact">
            {lang === "zh" ? "联系合作" : lang === "id" ? "Hubungi saya" : "Let's talk"}
          </Link>
          <button
            className={`burger${open ? " open" : ""}`}
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="mmenu"
            onClick={() => setOpen((v) => !v)}
          >
            <i />
            <i />
          </button>
        </div>
      </header>
      <div
        className={`mmenu${open ? " open" : ""}`}
        id="mmenu"
        aria-label="Mobile menu"
        aria-hidden={!open}
      >
        {NAV.map((item, n) => (
          <Link
            key={item.to}
            href={item.to}
            style={{ "--i": n } as React.CSSProperties}
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          >
            <span className="mm-t">{label(item.label)}</span>
          </Link>
        ))}
        <div
          className="mmenu-foot"
          style={{ "--i": NAV.length } as React.CSSProperties}
        >
          <LangSwitch />
          <ThemeSwitch compact />
          <Link
            className="nav-cta"
            href="/contact"
            tabIndex={open ? 0 : -1}
            onClick={() => setOpen(false)}
          >
            {lang === "zh" ? "联系合作" : lang === "id" ? "Hubungi saya" : "Let's talk"}
          </Link>
        </div>
      </div>
    </>
  );
}

export function Footer() {
  const { lang } = useLanguage();
  const time = useLiveTime(site.tz, site.tzLabel);
  const [year] = useState(() => new Date().getFullYear());
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  return (
    <footer className="ft">
      <div>
        <Link className="brand" href="/">
          <BrandMark size={28} mark />
        </Link>
        <p>
          {t(
            `${site.role}. Exploring software engineering, AI, and automation.`,
            `${site.role}. Menjelajahi rekayasa perangkat lunak, AI, dan otomasi.`,
            `${site.role}。探索软件工程、AI 与自动化。`,
          )}
        </p>
        <div className="ft-dl">
          <span>{t("Résumé", "CV", "简历")}</span>
          <a href={lang === "en" ? site.resume.atsEn : site.resume.atsId} download>
            {t("Download (PDF)", "Unduh (PDF)", "下载 (PDF)")}
          </a>
        </div>
        <div className="ft-dl">
          <span>Email</span>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <div className="ft-dl">
          <span>{t("Location", "Lokasi", "地址")}</span>
          <span>{pick(site.location, lang)}</span>
        </div>
      </div>
      <nav aria-label={t("Footer menu", "Menu footer", "页脚菜单")}>
        <h2>{t("Menu", "Menu", "菜单")}</h2>
        <Link href="/">{t("Home", "Beranda", "首页")}</Link>
        <Link href="/projects">{t("Projects", "Proyek", "项目")}</Link>
        <Link href="/career">{t("Career", "Karier", "经历")}</Link>
        <Link href="/certificates">{t("Certificates", "Sertifikat", "证书")}</Link>
        <Link href="/contact">{t("Contact", "Kontak", "联系")}</Link>
      </nav>
      <nav aria-label={t("Social media", "Media sosial", "社交媒体")}>
        <h2>{t("Social", "Sosial", "社交")}</h2>
        {[
          ["WhatsApp", whatsappUrl(lang)],
          ["GitHub", site.social.github],
          ["Instagram", site.social.instagram],
          ["TikTok", site.social.tiktok],
          ["LinkedIn", site.social.linkedin],
        ].map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener">
            {name}
            <span className="sr">
              {" "}
              {t("(new tab)", "(tab baru)", "（新标签）")}
            </span>
          </a>
        ))}
      </nav>
      <div className="copy">
        <span>
          © {year} {site.name}. {t("All rights reserved.", "Hak cipta dilindungi.", "版权所有。")}
        </span>
        <span className="clk">
          <i />
          <span>{time}</span>
        </span>
        <a
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          {t("Back to top ↑", "Kembali ke atas ↑", "返回顶部 ↑")}
        </a>
      </div>
    </footer>
  );
}

const TILT_SELECTOR = ".card,.cert,.role,.ch,.lk,.tc2,.lv,.ct-box";
const MAG_SELECTOR = ".cta,.btn2,.nav-cta,.btn-w,.btn-o,.lt-soc a,.lt-acts button,.brand,.md-nav button";
const HOVER_SELECTOR = 'a,button,[role="button"],input,textarea,select,summary,label,.sv,.mq span';

export function CursorFX() {
  const spotRef = useRef<HTMLDivElement | null>(null);
  const curRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    const spot = spotRef.current;
    const cur = curRef.current;
    const dot = dotRef.current;
    if (!spot || !cur || !dot) return;

    const pointer = { x: innerWidth / 2, y: -400 };
    const smooth = { x: pointer.x, y: pointer.y };
    let started = false;
    let raf = 0;
    let tiltEl: HTMLElement | null = null;
    let magEl: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!started) {
        started = true;
        smooth.x = pointer.x;
        smooth.y = pointer.y;
        cur.classList.add("on");
        dot.classList.add("on");
      }
    };
    const onLeave = () => {
      cur.classList.remove("on");
      dot.classList.remove("on");
      started = false;
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      spot.style.transform = `translate3d(${pointer.x - 260}px,${pointer.y - 260}px,0)`;
      spot.style.backgroundPosition = `${260 - pointer.x}px ${260 - pointer.y}px`;
      smooth.x += (pointer.x - smooth.x) * 0.2;
      smooth.y += (pointer.y - smooth.y) * 0.2;
      cur.style.transform = `translate3d(${smooth.x}px,${smooth.y}px,0)`;
      dot.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`;
    };
    raf = requestAnimationFrame(tick);

    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      const labelled = target.closest<HTMLElement>("[data-cur]");
      if (labelled) {
        cur.classList.add("v");
        cur.classList.remove("h");
        const first = cur.firstElementChild as HTMLElement | null;
        if (first) first.textContent = labelled.dataset.cur ?? "";
      } else {
        cur.classList.remove("v");
        cur.classList.toggle("h", !!target.closest(HOVER_SELECTOR));
      }
    };
    const onDown = () => cur.classList.add("dn");
    const onUp = () => cur.classList.remove("dn");

    const resetTilt = (el: HTMLElement) => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--px", "0px");
      el.style.setProperty("--py", "0px");
    };
    const onTilt = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = e.target as Element | null;
      if (!target) return;
      const t = target.closest<HTMLElement>(TILT_SELECTOR);
      if (t !== tiltEl) {
        if (tiltEl) resetTilt(tiltEl);
        tiltEl = t;
      }
      if (tiltEl) {
        const r = tiltEl.getBoundingClientRect();
        const rx = (e.clientX - r.left) / r.width;
        const ry = (e.clientY - r.top) / r.height;
        tiltEl.style.setProperty("--mx", rx * 100 + "%");
        tiltEl.style.setProperty("--my", ry * 100 + "%");
        if (
          !tiltEl.classList.contains("tc2") &&
          !tiltEl.classList.contains("ct-box")
        ) {
          const k = tiltEl.classList.contains("lk") ? 4 : 6;
          tiltEl.style.setProperty("--rx", ((0.5 - ry) * k).toFixed(2) + "deg");
          tiltEl.style.setProperty("--ry", ((rx - 0.5) * k).toFixed(2) + "deg");
          tiltEl.style.setProperty("--px", ((0.5 - rx) * 18).toFixed(1) + "px");
          tiltEl.style.setProperty("--py", ((0.5 - ry) * 12).toFixed(1) + "px");
        }
      }
      const m = target.closest<HTMLElement>(MAG_SELECTOR);
      if (m !== magEl) {
        if (magEl) magEl.style.transform = "";
        magEl = m;
      }
      if (magEl) {
        const r = magEl.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        magEl.style.transform = `translate(${dx * 0.22}px,${dy * 0.3}px)`;
      }
    };
    const onPointerLeaveDoc = () => {
      if (tiltEl) resetTilt(tiltEl);
      if (magEl) magEl.style.transform = "";
      tiltEl = magEl = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointermove", onTilt, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeaveDoc);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointermove", onTilt);
      document.documentElement.removeEventListener("pointerleave", onPointerLeaveDoc);
    };
  }, []);

  return (
    <>
      <div className="spot" ref={spotRef} />
      <div className="cur" ref={curRef}>
        <span />
      </div>
      <div className="cur-d" ref={dotRef} />
    </>
  );
}

/** Copies text and shows a toast — exported for pages. */
export function useCopy() {
  const { copy } = useUI();
  return copy;
}

export { Icon };
