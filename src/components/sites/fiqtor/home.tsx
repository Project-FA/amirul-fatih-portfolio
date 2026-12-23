"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { formatWhatsApp, site, pad2, pick, whatsappUrl } from "@/lib/fiqtor/site";
import type { FaqItem } from "@/types/fiqtor";
import { useLanguage } from "./providers";
import { DotPortrait } from "./dot-portrait";
import { SplitTitle, CountUp, TechIcon } from "./common";
import { Section, ProjectCard, CertCard } from "./cards";
import { ArrowIcon, Icon } from "./icons";

import { useMediaQuery } from "./hooks";

/* ------------------------------------------------------------------ */
/* Headline typewriter rotator                                         */
/* ------------------------------------------------------------------ */

function useHeadlineRotator(phrases: string[]): string {
  const [state, setState] = useState({ text: "", index: 0, deleting: false });
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (reduced || !phrases.length) return;
    let cancelled = false;
    let timer = 0;
    let n = 0;
    let len = 0;
    let deleting = false;

    const write = (value: string) => {
      if (!cancelled) setState({ text: value, index: n, deleting });
    };
    const tick = () => {
      const target = phrases[n] ?? "";
      len += deleting ? -1 : 1;
      write(target.slice(0, len));
      let wait = deleting ? 35 : 70;
      if (!deleting && len === target.length) {
        deleting = true;
        wait = 1600;
      } else if (deleting && len === 0) {
        deleting = false;
        n = (n + 1) % phrases.length;
        wait = 320;
      }
      timer = window.setTimeout(tick, wait);
    };
    timer = window.setTimeout(tick, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phrases, reduced]);

  return reduced ? (phrases[0] ?? "") : state.text;
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function Hero() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const phrases = useMemo(
    () => site.headlineRotator[lang] || site.headlineRotator.en,
    [lang],
  );
  const rotating = useHeadlineRotator(phrases);
  const certCount = site.certs.reduce((a, c) => a + c.count, 0);
  const resume = lang === "en" ? site.resume.atsEn : site.resume.atsId;

  return (
    <section className="hero" id="hero">
      <div className="side left">
        <div className="eyebrow">
          <i />
          {t(
            "Available for roles & projects",
            "Terbuka untuk kerja & proyek",
            "开放全职与项目合作",
          )}
        </div>
        <h1 className="title">
          <span className="line">{t("Hi, I’m", "Halo, saya", "你好，我是")}</span>
          <span className="line">{site.name}</span>
        </h1>
        <p className="lead">
          {t(
            `${site.legalName} — ${site.role}, exploring software engineering, AI, and emerging technologies.`,
            `${site.legalName} — ${site.role}, menjelajahi rekayasa perangkat lunak, AI, dan teknologi yang sedang berkembang.`,
            `${site.legalName} — ${site.role}，探索软件工程、人工智能与新兴技术。`,
          )}
        </p>
        <p className="hero-rot">
          <span>{t("I build", "Saya membangun", "我专注于构建")}</span>
          <b>{rotating || phrases[0]}</b>
          <span className="caret" aria-hidden="true" />
        </p>
        <div
          className="hero-stats"
          aria-label={t("Quick facts", "Ringkasan", "核心数据")}
        >
          <div>
            <b>{site.years}+</b>
            <small>{t("Years learning", "Tahun belajar", "学习年限")}</small>
          </div>
          <div>
            <b>{site.projects.length}</b>
            <small>{t("Projects", "Proyek", "已上线项目")}</small>
          </div>
          <div>
            <b>{certCount}</b>
            <small>{t("Certificates", "Sertifikat", "专业证书")}</small>
            <em className="hs-sub">
              {t(
                `${site.certs.length} records`,
                `${site.certs.length} entri`,
                `${site.certs.length} 份档案`,
              )}
            </em>
          </div>
          <div>
            <b>{site.clients > 0 ? `${site.clients}+` : "—"}</b>
            <small>{t("Clients", "Klien", "合作客户")}</small>
            <em className="hs-sub">{t("placeholder", "placeholder", "占位")}</em>
          </div>
        </div>
      </div>

      <DotPortrait started />

      <div className="side right">
        <h2 className="title outline">
          <span className="line">{t("From idea", "Dari ide", "从想法")}</span>
          <span className="line">{t("to real.", "jadi nyata.", "到现实。")}</span>
        </h2>
        <p className="lead">
          {t(
            "Practical software, AI agents, and automation experiments, built from the ground up.",
            "Perangkat lunak praktis, agen AI, dan eksperimen otomasi, dibangun dari awal.",
            "实用软件、AI 智能体和自动化实验，从头开始构建。",
          )}
        </p>
        <div className="tags">
          <span className="tag">
            <TechIcon tech="React" size={14} />
            Web Apps
          </span>
          <span className="tag">
            <TechIcon tech="Gemini" size={14} />
            AI
          </span>
          <span className="tag">
            <TechIcon tech="n8n" size={14} />
            Automation
          </span>
          <span className="tag">
            <TechIcon tech="Three.js" size={14} />
            3D
          </span>
        </div>
        <div className="cta-row-hero">
          <Link className="cta" href="/projects">
            {t("See the work", "Lihat karya", "查看作品")}
            <ArrowIcon size={16} strokeWidth={2.4} />
          </Link>
          <a className="cta-ghost" href={resume} download>
            {t("Download CV", "Unduh CV", "下载简历")} ↓
          </a>
          <a
            className="cta-ghost"
            href={whatsappUrl(lang)}
            target="_blank"
            rel="noopener"
          >
            {t("Start a project", "Mulai proyek", "启动项目")}
            <span className="sr">
              {" "}
              {t("(opens WhatsApp)", "(membuka WhatsApp)", "（打开 WhatsApp）")}
            </span>
          </a>
        </div>
        <div className="hero-social-bar">
          <div
            className="hsb-links"
            aria-label={t("Social profiles", "Profil sosial", "社交账号")}
          >
            {site.socialLinks.map((s) => (
              <a
                key={s.icon}
                href={s.url}
                target="_blank"
                rel="noopener"
                aria-label={pick(s.label, lang)}
                title={pick(s.label, lang)}
                className="hsb-btn"
              >
                <Icon name={s.icon} size={18} />
              </a>
            ))}
          </div>
          <span className="hsb-sep" aria-hidden="true" />
          <a
            href={site.company.url}
            target="_blank"
            rel="noopener"
            className="hsb-hub"
            title={`${site.company.name}: ${site.company.url}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={site.company.image}
              alt={`${site.company.name} logo`}
              width={18}
              height={18}
              loading="lazy"
              className="hsb-hub-img"
            />
            <span>{site.company.name}</span>
            <ArrowIcon size={12} strokeWidth={2.4} />
          </a>
        </div>
      </div>
      <div className="scroll-hint">
        <span />
        {t("Scroll", "Gulir", "滚动")}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Tech marquee strip                                                  */
/* ------------------------------------------------------------------ */

function TechStrip() {
  const { lang } = useLanguage();
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let offset = 0;
    let dir = -1;
    let drift = 0;
    let lastY = window.scrollY;
    let paused = false;

    const onScroll = () => {
      const delta = window.scrollY - lastY;
      lastY = window.scrollY;
      drift = Math.max(-40, Math.min(40, delta));
      if (delta) dir = delta > 0 ? -1 : 1;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(([entry]) => {
      paused = !entry.isIntersecting;
      lastY = window.scrollY;
    }, { rootMargin: "120px" });
    io.observe(el);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (paused) return;
      drift *= 0.92;
      offset += dir * (0.7 + Math.abs(drift) * 0.35);
      const half = el.scrollWidth / 2;
      if (offset <= -half) offset += half;
      if (offset > 0) offset -= half;
      el.style.transform = `translate3d(${offset}px,0,0)`;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="strip"
      aria-label={lang === "zh" ? "技术栈" : lang === "en" ? "Tech stack" : "Teknologi"}
    >
      <div className="mq" ref={trackRef}>
        {site.stack.map((tech) => (
          <span key={tech}>
            <TechIcon tech={tech} />
            {tech}
          </span>
        ))}
        {site.stack.map((tech) => (
          <span key={`b${tech}`} aria-hidden="true">
            <TechIcon tech={tech} />
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* About extras                                                        */
/* ------------------------------------------------------------------ */

function KeyFacts() {
  const { lang } = useLanguage();
  const certs = site.certs.reduce((a, c) => a + c.count, 0);
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const rows: { k: Record<"en" | "id" | "zh", string>; v: Record<"en" | "id" | "zh", string> }[] = [
    {
      k: { en: "Who", id: "Siapa", zh: "关于" },
      v: {
        en: `${site.legalName} — ${site.role}.`,
        id: `${site.legalName} — ${site.role}.`,
        zh: `${site.legalName} — ${site.role}。`,
      },
    },
    {
      k: { en: "Based in", id: "Berbasis di", zh: "所在地" },
      v: {
        en: `${pick(site.location, "en")} · GMT+7 (WIB)`,
        id: `${pick(site.location, "id")} · GMT+7 (WIB)`,
        zh: `${pick(site.location, "zh")} · GMT+7 (WIB)`,
      },
    },
    {
      k: { en: "Studying", id: "Pendidikan", zh: "在读" },
      v: {
        en: "Informatics (S1), UNISNU Jepara · start year to be added",
        id: "Informatika (S1), UNISNU Jepara · tahun masuk menyusul",
        zh: "信息学本科，UNISNU Jepara · 入学年份待补充",
      },
    },
    {
      k: { en: "Exploring", id: "Menjelajahi", zh: "探索方向" },
      v: {
        en: "AI-powered agents, intelligent automation, data engineering, technology-driven visual experiences",
        id: "Agen berbasis AI, otomasi cerdas, rekayasa data, pengalaman visual berbasis teknologi",
        zh: "AI 智能体、智能自动化、数据工程、技术驱动的视觉体验",
      },
    },
    {
      k: { en: "Certified in", id: "Sertifikasi", zh: "认证" },
      v: {
        en: `${certs} credential${certs === 1 ? "" : "s"} — Dicoding Academy: Spec-Driven Development dengan Kiro`,
        id: `${certs} kredensial — Dicoding Academy: Spec-Driven Development dengan Kiro`,
        zh: `已获 ${certs} 项认证 — Dicoding Academy《Spec-Driven Development dengan Kiro》`,
      },
    },
    {
      k: { en: "Languages", id: "Bahasa", zh: "语言" },
      v: {
        en: "Bahasa Indonesia, English",
        id: "Bahasa Indonesia, Inggris",
        zh: "印尼语、英语",
      },
    },
    {
      k: { en: "Contact", id: "Kontak", zh: "联系方式" },
      v: {
        en: `${site.email} · WhatsApp ${formatWhatsApp(site.wa)}`,
        id: `${site.email} · WhatsApp ${formatWhatsApp(site.wa)}`,
        zh: `${site.email} · WhatsApp ${formatWhatsApp(site.wa)}`,
      },
    },
  ];
  const head = t("Key facts", "Fakta singkat", "核心信息");
  return (
    <div
      className="kfacts rv"
      aria-label={t("Key facts", "Fakta singkat", "核心信息")}
    >
      <h3>{head}</h3>
      <dl>
        {rows.map((r) => (
          <div key={r.k.en}>
            <dt>{pick(r.k, lang)}</dt>
            <dd>{pick(r.v, lang)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function TechCloud() {
  const { lang } = useLanguage();
  const ref = useRef<HTMLDivElement | null>(null);
  const seq = useRef(0);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>("button"));
    const onMove = (e: PointerEvent) => {
      buttons.forEach((b) => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        if (d < 130 && d > 0) {
          const f = (1 - d / 130) * 26;
          b.style.setProperty("--tx", ((-dx / d) * f).toFixed(1) + "px");
          b.style.setProperty("--ty", ((-dy / d) * f).toFixed(1) + "px");
        } else {
          b.style.setProperty("--tx", "0px");
          b.style.setProperty("--ty", "0px");
        }
      });
    };
    const onLeave = () =>
      buttons.forEach((b) => {
        b.style.setProperty("--tx", "0px");
        b.style.setProperty("--ty", "0px");
      });
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      className="cloud rv"
      id="cloud"
      aria-label={lang === "zh" ? "技术栈" : lang === "en" ? "Tech stack" : "Teknologi"}
      ref={ref}
      onClick={(e) => {
        const target = (e.target as Element).closest("button");
        if (!target || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const id = ++seq.current;
        setRipples((prev) => [
          ...prev,
          { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
        ]);
        setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 800);
        target.classList.add("pop");
        setTimeout(() => target.classList.remove("pop"), 500);
      }}
    >
      <p className="cloud-hint">
        {lang === "zh"
          ? "悬停在技能上"
          : lang === "en"
            ? "Hover a skill"
            : "Dekatkan kursor ke skill"}
      </p>
      {site.stack.map((tech) => (
        <button type="button" key={tech}>
          <TechIcon tech={tech} />
          {tech}
        </button>
      ))}
      {ripples.map((r) => (
        <i className="rp" style={{ left: r.x, top: r.y }} key={r.id} />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

function Testimonials() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const list = site.testimonials;
  return (
    <Section
      id="testimonials"
      kick={t("Testimonials", "Testimoni", "客户评价")}
      title={t("What clients say.", "Kata klien.", "客户怎么说。")}
    >
      <p className="lead-sub rv">
        {t(
          `Sample testimonials (${list.length} placeholders) — replace them with real quotes once available.`,
          `Contoh testimoni (${list.length} placeholder) — ganti dengan kutipan asli setelah tersedia.`,
          `示例评价（${list.length} 条占位内容）— 获得真实评价后请替换。`,
        )}
      </p>
      <div className="tsm-wrap">
        <div
          className="tsm tsm-rail"
          tabIndex={0}
          role="region"
          aria-label={t("Client testimonials", "Testimoni klien", "客户评价")}
        >
          {list.map((c, idx) => (
            <figure className={idx < 6 ? "ts rv ts-rated" : "ts rv"} key={c.name}>
              <div className="ts-h">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.img}
                  alt={pick(c.role, lang)}
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  <b>{c.name}</b>
                  <span>{pick(c.role, lang)}</span>
                </figcaption>
              </div>
              <blockquote>{pick(c.quote, lang)}</blockquote>
              {!c.name.toLowerCase().startsWith("placeholder") && (
                <div
                  className="ts-stars"
                  aria-label={t("Rated 5 out of 5", "Dinilai 5 dari 5", "评分 5 / 5")}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg viewBox="0 0 20 20" aria-hidden="true" key={i}>
                      <path d="M9.05 2.93a1 1 0 0 1 1.9 0l1.07 3.29a1 1 0 0 0 .95.69h3.46a1 1 0 0 1 .59 1.81l-2.8 2.03a1 1 0 0 0-.37 1.12l1.07 3.29a1 1 0 0 1-1.54 1.12l-2.8-2.03a1 1 0 0 0-1.17 0l-2.8 2.03a1 1 0 0 1-1.54-1.12l1.07-3.29a1 1 0 0 0-.36-1.12L3.87 8.72A1 1 0 0 1 4.46 6.9h3.46a1 1 0 0 0 .95-.69z" />
                    </svg>
                  ))}
                </div>
              )}
            </figure>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Services table                                                      */
/* ------------------------------------------------------------------ */

function ServicesTable() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  return (
    <Section
      id="services"
      kick={t("Services", "Layanan", "服务")}
      title={t(
        "What we can build together.",
        "Apa yang bisa kita bangun.",
        "我们能共同打造的数字化成果。",
      )}
    >
      <div className="prt-wrap rv">
        <table className="prt">
          <caption className="sr">
            {t("Services offered", "Layanan yang ditawarkan", "提供的服务")}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t("Service", "Layanan", "服务项目")}</th>
              <th scope="col">{t("Best for", "Cocok untuk", "适用场景")}</th>
              <th scope="col">
                <span className="sr">{t("Action", "Tindakan", "操作")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {site.services.map((s) => (
              <tr id={`pricing-${s.slug}`} key={s.slug}>
                <th scope="row" data-label={t("Service", "Layanan", "服务项目")}>
                  <span className="prt-name">{pick(s.title, lang)}</span>
                  <span className="prt-meta">{pick(s.meta, lang)}</span>
                </th>
                <td
                  data-label={t("Best for", "Cocok untuk", "适用场景")}
                  className="prt-fit"
                >
                  {pick(s.fitsFor, lang)}
                </td>
                <td className="prt-cta">
                  <a
                    className="sv-cta"
                    href={whatsappUrl(lang, pick(s.title, lang))}
                    target="_blank"
                    rel="noopener"
                  >
                    {t("Discuss", "Konsultasi", "咨询")} →
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="prt-note">{pick(site.budgetNote, lang)}</p>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Process + FAQ                                                       */
/* ------------------------------------------------------------------ */

function Process() {
  const { lang } = useLanguage();
  return (
    <div className="prc">
      {site.process.map((step) => (
        <div className="pr rv" key={step.title.en}>
          <h3>{pick(step.title, lang)}</h3>
          <p>{pick(step.desc, lang)}</p>
        </div>
      ))}
    </div>
  );
}

export function FaqList({
  limit,
  compact = false,
}: {
  limit?: number;
  compact?: boolean;
}) {
  const { lang } = useLanguage();
  const items: FaqItem[] = limit ? site.faq.slice(0, limit) : site.faq;
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className={`faq${compact ? " faq-compact" : ""}`}>
      {items.map((f, i) => {
        const open = openIdx === i;
        return (
          <div
            className={`fq rv${open ? " open" : ""}`}
            style={{ "--d": `${(i * 0.06).toFixed(2)}s` } as CSSProperties}
            key={f.q.en}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`fq-bd-${i}`}
              id={`fq-h-${i}`}
              onClick={() => setOpenIdx(open ? null : i)}
            >
              <span>{pick(f.q, lang)}</span>
              <span className="pl" aria-hidden="true">
                +
              </span>
            </button>
            <div
              className="bd"
              id={`fq-bd-${i}`}
              role="region"
              aria-labelledby={`fq-h-${i}`}
            >
              <div>
                <p>{pick(f.a, lang)}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live section                                                        */
/* ------------------------------------------------------------------ */

function Proof() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const stats = [
    { v: site.projects.length, suffix: "", k: t("Public projects", "Proyek publik", "公开项目") },
    { v: 4, suffix: "", k: t("Focus areas", "Area fokus", "关注方向") },
    { v: 24, prefix: "<", suffix: "h", k: t("Typical reply time", "Waktu balas", "典型回复时间") },
    { v: site.years, suffix: "+", k: t("Years learning", "Tahun belajar", "学习年限") },
  ];
  return (
    <div
      className="proof rv"
      aria-label={t("What you can expect", "Yang bisa Anda harapkan", "您可以期待的")}
    >
      {stats.map((s) => (
        <div className="pf" key={s.k}>
          <b>
            {s.prefix ?? ""}
            <CountUp value={s.v} />
            {s.suffix}
          </b>
          <small>{s.k}</small>
        </div>
      ))}
    </div>
  );
}

function LiveCards() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const coins = [
    { key: "btc", name: "Bitcoin", icon: "/img/cryptocurrency/bitcoin.png" },
    { key: "eth", name: "Ethereum", icon: "/img/cryptocurrency/etherium.png" },
    { key: "sol", name: "Solana", icon: "/img/cryptocurrency/solana.png" },
  ];

  return (
    <div className="live rv">
      {coins.map((c) => (
        <div className="lv" key={c.key}>
          <div className="lv-h">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.icon}
              alt={`${c.name} icon`}
              width={18}
              height={18}
              loading="lazy"
              style={{ width: "1.1rem", height: "1.1rem", borderRadius: "50%" }}
            />
            {c.name}
          </div>
          <small>
            {t(
              "Price feed offline. Open CoinGecko for live rates.",
              "Feed harga mati. Buka CoinGecko untuk harga live.",
              "价格源离线，访问 CoinGecko 查看实时价格。",
            )}
          </small>
        </div>
      ))}

      <div className="lv">
        <div
          className="lv-h"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Icon name="tiktok" size={17} />
            <span>{t("Social reach", "Jangkauan sosial", "社交覆盖")}</span>
          </div>
        </div>
        <small>
          {t(
            "Social reach placeholder — real follower and engagement figures will be shown once accounts are connected.",
            "Jangkauan sosial placeholder — angka pengikut dan interaksi asli akan tampil setelah akun terhubung.",
            "社交数据占位 — 关联账号后将显示真实粉丝与互动数据。",
          )}
        </small>
        <small className="lv-stale">
          {t(
            "Placeholder figures (feed offline)",
            "Angka placeholder (feed mati)",
            "占位数据（数据源离线）",
          )}
        </small>
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            fontSize: ".82rem",
            width: "fit-content",
            marginTop: "0.2rem",
          }}
        >
          <a href={site.social.tiktok} target="_blank" rel="noopener">
            TikTok ↗
          </a>
          <a href={site.social.instagram} target="_blank" rel="noopener">
            Instagram ↗
          </a>
        </div>
      </div>

      <div className="lv">
        <div className="lv-h">
          <Icon name="cert" size={17} />
          {t("Coding lifetime", "Total waktu coding", "总编码时长")}
        </div>
        <small>
          {t(
            "Stats are being maintained. Check the WakaTime profile directly.",
            "Statistik sedang dalam pemeliharaan. Cek profil WakaTime langsung.",
            "统计维护中，请直接访问 WakaTime 主页。",
          )}
        </small>
        <a
          href={`https://wakatime.com/@${site.wakatime}`}
          target="_blank"
          rel="noopener"
          style={{ fontSize: ".82rem", width: "fit-content" }}
        >
          wakatime.com/@{site.wakatime} ↗
        </a>
      </div>

      <div className="lv">
        <div className="lv-h">
          <Icon name="github" size={17} />
          {t("GitHub contributions", "Kontribusi GitHub", "GitHub 贡献")}
        </div>
        <small>
          {t(
            "Open the profile for live activity.",
            "Buka profil untuk aktivitas langsung.",
            "访问主页查看实时活动。",
          )}
        </small>
        <small>
          {t("last 12 months", "12 bulan terakhir", "过去 12 个月")}
        </small>
        <a
          href={site.social.github}
          target="_blank"
          rel="noopener"
          style={{ fontSize: ".82rem", width: "fit-content" }}
        >
          github.com/{site.github} ↗
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* GitHub contribution heatmap                                         */
/* ------------------------------------------------------------------ */

interface Day {
  date: string;
  count: number;
  level: number;
}

function placeholderDays(): Day[] {
  const out: Day[] = [];
  const today = new Date();
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 370; n >= 0; n--) {
    const d = new Date(today.getTime() - n * 864e5);
    const wd = d.getUTCDay();
    const r = rand();
    const count =
      wd === 0 || wd === 6
        ? r > 0.7
          ? Math.floor(r * 3)
          : 0
        : r > 0.5
          ? Math.floor(r * 6)
          : 0;
    out.push({
      date: d.toISOString().slice(0, 10),
      count,
      level: count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 7 ? 3 : 4,
    });
  }
  return out;
}

function GithubSection() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const [state, setState] = useState<{ days: Day[]; live: boolean; loading: boolean }>(
    () => ({
      days: placeholderDays(),
      live: false,
      loading: true,
    }),
  );
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const level = (c: number) => (c === 0 ? 0 : c < 2 ? 1 : c < 4 ? 2 : c < 7 ? 3 : 4);
    fetch("/api/github/contributions")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("request failed"))))
      .then((data: { contributions?: { date: string; count: number; level: number }[] }) => {
        const days = (data.contributions ?? []).map((d) => {
          const count = Number(d.count ?? 0);
          return { date: d.date, count, level: level(count) };
        });
        if (!days.length) throw new Error("empty payload");
        if (!cancelled) setState({ days, live: true, loading: false });
      })
      .catch(() => {
        if (!cancelled) setState((prev) => ({ ...prev, live: false, loading: false }));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const totals = useMemo(() => {
    let tot = 0;
    let best = 0;
    let run = 0;
    state.days.forEach((d) => {
      tot += d.count;
      run = d.count ? run + 1 : 0;
      best = Math.max(best, run);
    });
    return { tot, best };
  }, [state.days]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const cells = Array.from(el.querySelectorAll<HTMLElement>("i[data-tip]"));
    const onMove = (e: PointerEvent) => {
      const cell = (e.target as Element).closest<HTMLElement>("i[data-tip]");
      if (!cell) return;
      const idx = cells.indexOf(cell);
      cells.forEach((c) => c.classList.remove("h0", "h1", "h2"));
      cell.classList.add("h0");
      const heat1 = [idx - 1, idx + 1, idx - 7, idx + 7];
      const heat2 = [idx - 2, idx + 2, idx - 14, idx + 14, idx - 8, idx - 6, idx + 6, idx + 8];
      heat1.forEach((i) => cells[i]?.classList.add("h1"));
      heat2.forEach((i) => cells[i]?.classList.add("h2"));
      const r = cell.getBoundingClientRect();
      setTip({ text: cell.dataset.tip ?? "", x: r.left + r.width / 2, y: r.top });
    };
    const onLeave = () => {
      cells.forEach((c) => c.classList.remove("h0", "h1", "h2"));
      setTip(null);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [state.days]);

  const first = state.days[0];
  const offset = first ? new Date(first.date + "T00:00:00Z").getUTCDay() : 0;
  const tipText = (d: Day) =>
    lang === "zh"
      ? `${d.count} 次贡献 · ${d.date}`
      : lang === "en"
        ? `${d.count} contribution${d.count === 1 ? "" : "s"} · ${d.date}`
        : `${d.count} kontribusi · ${d.date}`;

  return (
    <Section
      id="github"
      kick={t("Activity", "Aktivitas", "活跃度")}
      title={t(
        "Shipping code, every week.",
        "Ngoding tiap minggu, terlihat.",
        "每周持续编码，有据可查。",
      )}
    >
      <div className="ghh rv">
        <div>
          <b>
            {state.loading ? (
              <span
                className="lv-skel"
                style={{ display: "inline-block", width: "4rem", height: "1em" }}
              />
            ) : (
              <CountUp value={totals.tot} />
            )}
          </b>
          <small>
            {t(
              "contributions in the last year",
              "kontribusi setahun terakhir",
              "过去一年的贡献",
            )}
          </small>
        </div>
        <div>
          <b>
            {state.loading ? (
              <span
                className="lv-skel"
                style={{ display: "inline-block", width: "3rem", height: "1em" }}
              />
            ) : (
              <CountUp value={totals.best} />
            )}
          </b>
          <small>
            {t("longest daily streak", "streak harian terpanjang", "最长连续天数")}
          </small>
        </div>
      </div>
      <div
        className="hmw rv"
        style={{ opacity: state.live || state.loading ? undefined : 0.55 }}
      >
        <div className="hm" ref={gridRef} aria-hidden="true">
          {Array.from({ length: offset }).map((_, i) => (
            <i style={{ visibility: "hidden" }} key={`o${i}`} />
          ))}
          {state.days.map((d, i) => (
            <i data-l={d.level} data-tip={tipText(d)} key={i} />
          ))}
        </div>
      </div>
      <p className="gh-note">
        {state.loading ? (
          t("Loading contributions…", "Memuat kontribusi…", "加载贡献数据…")
        ) : state.live ? (
          <>
            {t("Live data from", "Data langsung dari", "实时数据来自")}{" "}
            <a href={site.social.github} target="_blank" rel="noopener">
              github.com/{site.github}
            </a>
            .
          </>
        ) : (
          t(
            "GitHub is unreachable right now, showing a placeholder grid. Open the profile for live activity.",
            "GitHub tidak dapat dijangkau saat ini, menampilkan grid contoh. Buka profil untuk aktivitas langsung.",
            "GitHub 暂时无法访问，显示占位网格。打开个人资料查看实时活动。",
          )
        )}
      </p>
      {tip && (
        <div
          className="tip on"
          style={{
            transform: `translate(${tip.x}px,${tip.y}px) translate(-50%,-140%)`,
          }}
        >
          {tip.text}
        </div>
      )}
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Home view                                                           */
/* ------------------------------------------------------------------ */

export function HomeView() {
  const { lang } = useLanguage();
  const mobile = useMediaQuery("(max-width:900px)");
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const certCount = site.certs.reduce((a, c) => a + c.count, 0);
  const featured = site.featuredProjects.slice(0, mobile ? 3 : 5);

  return (
    <>
      <Hero />
      <TechStrip />

      <Section
        id="projects"
        kick={t("Projects", "Proyek", "项目")}
        title={t(
          "Selected projects and experiments.",
          "Proyek dan eksperimen pilihan.",
          "精选项目与实验。",
        )}
      >
        <div className="pg">
          {featured.map((p, idx) => {
            const gi = site.projects.findIndex((x) => x.id === p.id);
            return <ProjectCard p={p} i={gi} big={idx === 0} key={p.id} />;
          })}
        </div>
        <p className="rv" style={{ marginTop: "1.5rem" }}>
          <Link className="btn2" href="/projects">
            {t(
              `All ${site.projects.length} projects`,
              `Semua ${site.projects.length} proyek`,
              `全部 ${site.projects.length} 个项目`,
            )}{" "}
            →
          </Link>
        </p>
      </Section>

      <Section
        id="about"
        kick={t("About", "Tentang", "关于")}
        title={t(
          "A student who builds from the ground up.",
          "Mahasiswa yang membangun dari awal.",
          "从头开始构建的学生。",
        )}
      >
        <div className="ab">
          <div>
            <p className="big rv">{pick(site.bio, lang)}</p>
            <p className="about-aka rv">
              {t(
                `Based in ${pick(site.location, "en")}. Open to learning, collaboration, and internship opportunities (placeholder status).`,
                `Berbasis di ${pick(site.location, "id")}. Terbuka untuk belajar, kolaborasi, dan kesempatan magang (status placeholder).`,
                `位于${pick(site.location, "zh")}。开放学习、交流与实习机会（占位状态）。`,
              )}
            </p>
            <Link
              className="btn2 rv"
              href="/career"
              style={{ display: "inline-block", marginTop: "1.4rem" }}
            >
              {t("See the career timeline", "Lihat perjalanan karier", "查看职业时间线")} →
            </Link>
            <div className="nums">
              <div className="num rv">
                <b>
                  <CountUp value={site.projects.length} />
                </b>
                <small>{t("Projects", "Proyek", "项目")}</small>
              </div>
              <div className="num rv">
                <b>
                  <CountUp value={site.years} />+
                </b>
                <small>{t("Years", "Tahun", "年")}</small>
              </div>
              <div className="num rv">
                <b>
                  <CountUp value={certCount} />
                </b>
                <small>{t("Certificates", "Sertifikat", "证书")}</small>
              </div>
            </div>
          </div>
          <div className="roles">
            <div className="role rv">
              <h4>
                {t("Informatics Student (S1)", "Mahasiswa Informatika (S1)", "信息学本科生")}
              </h4>
              <p>
                {t(
                  "Universitas Islam Nahdlatul Ulama (UNISNU) Jepara. Start year and academic details are placeholders to be filled in.",
                  "Universitas Islam Nahdlatul Ulama (UNISNU) Jepara. Tahun masuk dan detail akademik masih placeholder untuk dilengkapi.",
                  "就读于 Universitas Islam Nahdlatul Ulama（UNISNU）Jepara。入学年份与学业细节尚为占位内容。",
                )}
              </p>
            </div>
            <div className="role rv">
              <h4>
                {t("AI & Software Enthusiast", "Penggemar AI & Software", "AI 与软件爱好者")}
              </h4>
              <p>
                {t(
                  "Interested in AI-powered agents, intelligent automation, data engineering, and technology-driven visual experiences.",
                  "Tertarik pada agen berbasis AI, otomasi cerdas, rekayasa data, dan pengalaman visual berbasis teknologi.",
                  "关注 AI 智能体、智能自动化、数据工程以及技术驱动的视觉体验。",
                )}
              </p>
            </div>
          </div>
        </div>
        <KeyFacts />
        <TechCloud />
      </Section>

      <Testimonials />
      <ServicesTable />

      <Section
        id="how"
        kick={t("How it works", "Cara kerjanya", "合作流程")}
        title={t(
          "From first message to live.",
          "Dari chat pertama sampai online.",
          "从第一条消息到上线。",
        )}
      >
        <Process />
        <div className="home-faq">
          <h3 className="rv">
            {t("Common questions.", "Pertanyaan umum.", "常见问题。")}
          </h3>
          <FaqList limit={4} compact />
          <p className="rv">
            <Link className="btn2" href="/contact">
              {t(
                "All questions & the contact form",
                "Semua pertanyaan & form kontak",
                "全部问题与联系表单",
              )}{" "}
              →
            </Link>
          </p>
        </div>
      </Section>

      <Section
        id="live"
        kick={t("Live", "Live", "实时")}
        title={t(
          "Real numbers, updated live.",
          "Angka nyata, diperbarui langsung.",
          "实时更新的真实数据。",
        )}
      >
        <Proof />
        <LiveCards />
      </Section>

      <Section
        id="certs"
        kick={t("Certificates", "Sertifikat", "证书")}
        title={t("Validated skills.", "Skill yang tervalidasi.", "经过验证的技能。")}
      >
        <div className="cg">
          {site.featuredCerts.map((c) => (
            <CertCard
              c={c}
              i={site.certs.findIndex((x) => x.id === c.id)}
              key={c.id}
            />
          ))}
        </div>
        <p className="rv" style={{ marginTop: "1.5rem" }}>
          <Link className="btn2" href="/certificates">
            {t(
              `All ${certCount} certificates`,
              `Semua ${certCount} sertifikat`,
              `全部 ${certCount} 个证书`,
            )}{" "}
            →
          </Link>
        </p>
      </Section>

      <GithubSection />

      <section className="cta-s" id="contact">
        <div className="big">
          <SplitTitle
            as="span"
            text={t("Got a project?", "Punya proyek?", "有项目吗?")}
          />
          <SplitTitle
            as="span"
            className="o"
            text={t("Let's build it.", "Kita bangun.", "一起实现.")}
          />
        </div>
        <div className="cta-row rv">
          <a
            className="cta"
            href={whatsappUrl(lang)}
            target="_blank"
            rel="noopener"
          >
            {t("Chat on WhatsApp", "Chat WhatsApp", "通过 WhatsApp 联系")}
            <ArrowIcon size={16} strokeWidth={2.2} />
            <span className="sr">
              {" "}
              {t("(new tab)", "(tab baru)", "（新标签）")}
            </span>
          </a>
          <span className="cta-alt">
            <a href={`mailto:${site.email}`} data-no-transition>
              {t("Email", "Email", "邮件")}
            </a>
            <Link href="/contact">{t("Contact form", "Form kontak", "联系表单")}</Link>
          </span>
        </div>
      </section>
    </>
  );
}

export { pad2 };
