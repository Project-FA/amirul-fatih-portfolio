"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { site, whatsappUrl } from "@/lib/fiqtor/site";
import { useLanguage } from "../providers";
import { PageHeader, WhatsAppGhost } from "../cards";

export function CareerView() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const tlRef = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState<number | null>(0);
  const [active, setActive] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    const el = tlRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const p = Math.max(
        0,
        Math.min(1, (window.innerHeight * 0.6 - rect.top) / rect.height),
      );
      el.style.setProperty("--p", p.toFixed(3));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    if (reduced) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActive(new Set(site.career.map((_, i) => i)));
      return () => {
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
      };
    }
    const css = Array.from(el.querySelectorAll<HTMLElement>(".ct"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = css.indexOf(entry.target as HTMLElement);
          if (idx < 0) return;
          setActive((prev) => {
            if (prev.has(idx)) return prev;
            const n = new Set(prev);
            n.add(idx);
            return n;
          });
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -30% 0px", threshold: 0.05 },
    );
    css.forEach((c) => io.observe(c));
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div>
      <PageHeader
        crumb={t("Career", "Karier", "经历")}
        title={t("My journey so far.", "Perjalanan saya.", "我的职业历程.")}
        lead={t(
          "Education and experience, newest first. Tap a card to read the highlights. Currently one placeholder education entry.",
          "Pendidikan dan pengalaman, terbaru di atas. Ketuk kartu untuk membaca detailnya. Saat ini satu entri pendidikan placeholder.",
          "教育与实践经历，最新优先。点击卡片查看详情。目前有一条占位教育经历。",
        )}
      >
        <WhatsAppGhost
          label={t(
            "Need someone like this?",
            "Butuh orang seperti ini?",
            "需要这样的人?",
          )}
          href={whatsappUrl(lang)}
        />
      </PageHeader>

      <section className="sec pgsec">
        <div className="career-tl" ref={tlRef}>
          {site.career.map((c, n) => {
            const open = expanded === n;
            const isActive = active.has(n);
            return (
              <div
                className={`ct rv${isActive ? " in act" : ""}${open ? " ex" : ""}`}
                style={{ "--d": `${(n * 0.09).toFixed(2)}s` } as CSSProperties}
                key={c.org + n}
              >
                <div className="ct-box">
                  <button
                    type="button"
                    className="pl"
                    aria-expanded={open}
                    aria-controls={`ct-px-${n}`}
                    aria-label={
                      open
                        ? t(
                            `Hide highlights for ${c.role.en}`,
                            `Sembunyikan pencapaian ${c.role.id}`,
                            `隐藏 ${c.role[lang] || c.role.en} 的成就亮点`,
                          )
                        : t(
                            `See highlights for ${c.role.en}`,
                            `Lihat pencapaian ${c.role.id}`,
                            `查看 ${c.role[lang] || c.role.en} 的成就亮点`,
                          )
                    }
                    onClick={() => setExpanded(open ? null : n)}
                  >
                    <span aria-hidden="true">+</span>
                  </button>
                  <div className="ct-head">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="ct-logo"
                      src={c.logo}
                      alt={`${c.org} logo`}
                      loading="lazy"
                      width={42}
                      height={42}
                    />
                    <div>
                      <time>
                        {c.period[lang] || c.period.en}
                        {c.end === null && (
                          <span
                            className="ct-now"
                            title={t(
                              "Ongoing role",
                              "Peran yang masih berjalan",
                              "进行中的角色",
                            )}
                          >
                            <i aria-hidden="true" />
                            {t("Now", "Sekarang", "现在")}
                          </span>
                        )}
                      </time>
                      <h3>{c.role[lang] || c.role.en}</h3>
                      <div className="org">{c.org}</div>
                      <div className="loc">{c.location[lang] || c.location.en}</div>
                    </div>
                  </div>
                  <p className="ds">{c.desc[lang] || c.desc.en}</p>
                  <div className="ct-actions">
                    <button
                      type="button"
                      className="btn-o"
                      style={{
                        fontSize: ".8rem",
                        minHeight: "2.3rem",
                        padding: "0 1rem",
                      }}
                      aria-expanded={open}
                      onClick={() => setExpanded(open ? null : n)}
                    >
                      {open
                        ? t("Hide highlights", "Sembunyikan", "隐藏亮点")
                        : t("See highlights", "Lihat pencapaian", "查看亮点")}
                    </button>
                    {c.website && (
                      <a href={c.website} target="_blank" rel="noopener">
                        {t("Visit", "Kunjungi", "访问")} ↗
                      </a>
                    )}
                  </div>
                  <div className="px" id={`ct-px-${n}`}>
                    <div>
                      <ul>
                        {c.points.map((pt) => (
                          <li key={pt.en}>{pt[lang] || pt.en}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            display: "flex",
            gap: ".8rem",
            flexWrap: "wrap",
            marginTop: "2rem",
          }}
        >
          <a
            className="btn2"
            href={lang === "en" ? site.resume.atsEn : site.resume.atsId}
            target="_blank"
            rel="noopener"
          >
            {t("Download résumé (PDF)", "Unduh CV (PDF)", "下载简历 (PDF)")} ↓
          </a>
          <a
            className="btn2"
            href={lang === "en" ? site.resume.creativeEn : site.resume.creativeId}
            target="_blank"
            rel="noopener"
          >
            {t("Creative résumé", "CV kreatif", "创意简历")} ↗
          </a>
          <Link className="btn2" href="/contact">
            {t("Work with me", "Bekerja sama", "与我合作")} →
          </Link>
        </div>
      </section>
    </div>
  );
}
