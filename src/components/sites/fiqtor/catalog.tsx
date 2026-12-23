"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { site, pad2, pick, formatDate, firstSentence } from "@/lib/fiqtor/site";
import type { Cert, Project } from "@/types/fiqtor";
import { useCatalog, useLanguage } from "./providers";
import { ArrowIcon, CheckIcon } from "./icons";

const CLOSE_MS = 260;

function OpenGlyph() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      <path d="M7 17L17 7M8 7h9v9" />
    </svg>
  );
}

interface LightboxState {
  list: [string, string][];
  i: number;
}

function Lightbox({
  list,
  i,
  setI,
  onClose,
}: {
  list: [string, string][];
  i: number;
  setI: (i: number) => void;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [out, setOut] = useState(false);
  const startX = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const mod = (n: number) => (n + list.length) % list.length;
  const cur = list[mod(i)];

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
    return () => cancelAnimationFrame(r);
  }, []);

  useEffect(() => {
    document.body.classList.add("nosc");
    return () => document.body.classList.remove("nosc");
  }, []);

  const go = useCallback(
    (n: number) => {
      setOut(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setI(mod(n));
        setOut(false);
      }, 180);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setI, list.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go, onClose]);

  return (
    <div
      className={`lb${open ? " open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={t("Image preview", "Pratinjau gambar", "图片预览")}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="lb-s"
        onPointerDown={(e) => {
          startX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <button
          className="lx"
          type="button"
          aria-label={t("Close image", "Tutup gambar", "关闭图片")}
          onClick={onClose}
        >
          ×
        </button>
        {list.length > 1 && (
          <>
            <button
              className="lp"
              type="button"
              aria-label={t("Previous image", "Gambar sebelumnya", "上一张图片")}
              onClick={() => go(i - 1)}
            >
              ‹
            </button>
            <button
              className="ln"
              type="button"
              aria-label={t("Next image", "Gambar berikutnya", "下一张图片")}
              onClick={() => go(i + 1)}
            >
              ›
            </button>
          </>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={out ? "out" : ""} src={cur[0]} alt={cur[1]} />
      </div>
      <div className="lb-i">
        <span>
          <b>{cur[1]}</b>
        </span>
        <div className="lb-dots">
          {list.map((_, n) => (
            <i className={n === mod(i) ? "on" : ""} key={n} />
          ))}
        </div>
        <span>
          {mod(i) + 1} / {list.length}
        </span>
      </div>
    </div>
  );
}

export function CatalogModal() {
  const { cur, close, step, list } = useCatalog();
  const { lang } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [shown, setShown] = useState<{ type: "project" | "cert"; i: number } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevRef = useRef<{ type: string; i: number } | null>(null);
  const wasOpen = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const [shownList, setShownList] = useState<(Project | Cert)[]>([]);

  useEffect(() => {
    window.clearTimeout(closeTimer.current);
    if (cur) {
      const sameType =
        prevRef.current !== null && cur.type === prevRef.current.type;
      prevRef.current = { type: cur.type, i: cur.i };
      setSwitching(sameType);
      setShown(cur);
      setShownList(list);
      setMounted(true);
      if (wasOpen.current) {
        setOpen(true);
      } else {
        setOpen(false);
        requestAnimationFrame(() => setOpen(true));
      }
      wasOpen.current = true;
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      const raf = requestAnimationFrame(() =>
        requestAnimationFrame(() => setSwitching(false)),
      );
      const focusTimer = window.setTimeout(
        () => panelRef.current?.focus({ preventScroll: true }),
        60,
      );
      return () => {
        clearTimeout(focusTimer);
        cancelAnimationFrame(raf);
      };
    }
    const was = wasOpen.current;
    prevRef.current = null;
    wasOpen.current = false;
    setLightbox(null);
    setOpen(false);
    if (was) {
      closeTimer.current = window.setTimeout(() => {
        setMounted(false);
        setShown(null);
      }, CLOSE_MS);
    } else {
      setMounted(false);
      setShown(null);
    }
  }, [cur, list]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!cur) return;
    const onKey = (e: KeyboardEvent) => {
      if (lightbox) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cur, lightbox, close, step]);

  if (!shown) return null;
  const T = shown.type === "project";
  const entries = shownList.length ? shownList : T ? site.projects : site.certs;
  const D = entries[shown.i];
  const project = D && "title" in D ? (D as Project) : null;
  const cert = D && "name" in D ? (D as Cert) : null;
  const total = entries.length;
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;

  return (
    <>
      <div
        className={`md${mounted ? " show" : ""}${open ? " open" : ""}${open ? "" : " out"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mdT"
      >
        <div className="md-bg" onClick={close} />
        <div
          className={`md-p${switching ? " sw" : ""}`}
          tabIndex={-1}
          ref={panelRef}
        >
          <button
            className="md-x"
            type="button"
            onClick={close}
            aria-label={t("Close details", "Tutup detail", "关闭详情")}
          >
            ×
          </button>
          <div className="md-scroll" ref={scrollRef}>
            {project && (
              <div className="md-cov">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.thumb}
                  alt={`${pick(project.title, lang)} — cover`}
                  width={1600}
                  height={900}
                  decoding="async"
                />
                <div className="md-ct">
                  <div className="md-n">
                    {t("Project", "Proyek", "项目")} {pad2(shown.i + 1)} / {pad2(total)} ·{" "}
                    {project.category}
                  </div>
                  <h2 id="mdT">{pick(project.title, lang)}</h2>
                </div>
              </div>
            )}
            <div key={shown.i * 2 + (T ? 0 : 1)}>
              {project && (
                <div className="md-c">
                  <div className="md-row">
                    <div className="chips">
                      {project.tags.map((tag) => (
                        <span className="chip" key={tag.en}>
                          {pick(tag, lang)}
                        </span>
                      ))}
                    </div>
                    <div className="md-meta">
                      <div>
                        <small>{t("Category", "Kategori", "类别")}</small>
                        <b>{project.category}</b>
                      </div>
                      <div>
                        <small>{t("Type", "Jenis", "类型")}</small>
                        <b>
                          {project.featured
                            ? t("Flagship", "Unggulan", "旗舰")
                            : t("Shipped", "Rilis", "已发布")}
                        </b>
                      </div>
                      <div>
                        <small>{t("Stack", "Teknologi", "技术栈")}</small>
                        <b>{project.skills.slice(0, 2).join(", ")}</b>
                      </div>
                    </div>
                  </div>
                  <p className="md-lead">{firstSentence(pick(project.desc, lang))}</p>
                  <p className="md-txt">{pick(project.desc, lang)}</p>
                  <div>
                    <h3 className="md-h">{t("Built with", "Dibangun dengan", "构建技术")}</h3>
                    <div className="sk">
                      {project.skills.map((s, idx) => (
                        <span style={{ "--i": idx } as React.CSSProperties} key={s}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  {project.gallery.length > 0 && (
                    <div>
                      <h3 className="md-h">
                        {t("Screenshots", "Cuplikan layar", "屏幕截图")}
                      </h3>
                      <div className={`gal${project.gallery.length === 2 ? " two" : ""}`}>
                        {project.gallery.map((g, idx) => (
                          <button
                            type="button"
                            key={g.src + idx}
                            onClick={() =>
                              setLightbox({
                                list: project.gallery.map((x) => [
                                  x.src,
                                  pick(x.caption, lang),
                                ]),
                                i: idx,
                              })
                            }
                            aria-label={`${t("Enlarge", "Perbesar", "放大")}: ${pick(g.caption, lang)}`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img loading="lazy" src={g.src} alt={pick(g.caption, lang)} />
                            <span className="cap">{pick(g.caption, lang)}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="md-foot">
                    <Link className="cta" href={`/projects/${project.id}`} onClick={close}>
                      {t(
                        "Read the full case study",
                        "Baca studi kasus lengkap",
                        "阅读完整案例研究",
                      )}{" "}
                      <OpenGlyph />
                    </Link>
                    {project.url ? (
                      <a className="cta" href={project.url} target="_blank" rel="noopener">
                        {t("Open live project", "Buka proyek", "打开线上项目")}{" "}
                        <OpenGlyph />
                        <span className="sr">
                          {" "}
                          {t("(new tab)", "(tab baru)", "（新标签）")}
                        </span>
                      </a>
                    ) : null}
                    {project.repo ? (
                      <a className="cta" href={project.repo} target="_blank" rel="noopener">
                        {t("Source code", "Kode sumber", "源代码")}{" "}
                        <OpenGlyph />
                        <span className="sr">
                          {" "}
                          {t("(new tab)", "(tab baru)", "（新标签）")}
                        </span>
                      </a>
                    ) : null}
                    {!project.url && !project.repo ? (
                      <span className="soon">
                        {t(
                          "No public link yet",
                          "Tautan publik belum tersedia",
                          "暂无公开链接",
                        )}
                      </span>
                    ) : null}
                    <div className="md-nav">
                      <button type="button" onClick={() => step(-1)}>
                        ← {t("Previous", "Sebelumnya", "上一个")}
                      </button>
                      <button type="button" onClick={() => step(1)}>
                        {t("Next", "Berikutnya", "下一个")} →
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {cert && (
                <>
                  <div className="cert-view">
                    <button
                      type="button"
                      onClick={() => setLightbox({ list: [[cert.img, cert.name]], i: 0 })}
                      aria-label={t(
                        "Enlarge certificate image",
                        "Perbesar gambar sertifikat",
                        "放大证书图片",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cert.img}
                        alt={`Certificate: ${cert.name}`}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  </div>
                  <div className="md-c">
                    <div>
                      <div className="md-n">
                        {t("Certificate", "Sertifikat", "证书")} {pad2(shown.i + 1)} /{" "}
                        {pad2(total)} · {formatDate(cert.date, lang)}
                      </div>
                      <h2
                        id="mdT"
                        style={{
                          fontSize: "clamp(1.7rem,4vw,3rem)",
                          letterSpacing: "-.04em",
                          lineHeight: 1.05,
                          marginTop: ".5rem",
                        }}
                      >
                        {cert.name}
                      </h2>
                      <div className="md-sub">
                        <span>
                          {t("Issued by", "Diterbitkan oleh", "颁发机构")}{" "}
                          <b>{pick(cert.issuer, lang)}</b>
                        </span>
                        <span>
                          {t("Issued", "Tanggal", "颁发日期")}{" "}
                          <b>{formatDate(cert.date, lang)}</b>
                        </span>
                        <span>
                          {t("Type", "Jenis", "类型")} <b>{pick(cert.kind, lang)}</b>
                        </span>
                        {cert.verified && (
                          <span className="md-vf">
                            <b>{t("Verifiable", "Dapat diverifikasi", "可验证")}</b>
                          </span>
                        )}
                        {cert.count > 1 && (
                          <span className="md-bundle">
                            <b>
                              {cert.count}{" "}
                              {t(
                                "certificates in this bundle",
                                "sertifikat dalam bundel ini",
                                "个证书在此合集中",
                              )}
                            </b>
                            <span>
                              {t(
                                'One record, issued separately — the list is under "Included certificates".',
                                'Satu entri yang diterbitkan terpisah, daftarnya ada di "Sertifikat yang termasuk".',
                                '单条记录，分别颁发 — 列表位于"包含的证书"中。',
                              )}
                            </span>
                          </span>
                        )}
                        {cert.academic && (
                          <span>
                            · {t("Academic credential", "Kredensial akademik", "学术证书")}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="md-row">
                      <div className="chips">
                        {cert.tags.map((tag) => (
                          <span className="chip" key={tag.en}>
                            {pick(tag, lang)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="md-txt">{pick(cert.desc, lang)}</p>
                    {cert.details && cert.details.length > 0 && (
                      <div>
                        <h3 className="md-h">
                          {t("Included certificates", "Sertifikat yang termasuk", "包含的证书")}
                        </h3>
                        <ul className="cdet">
                          {cert.details.map((d) => (
                            <li key={d.label}>
                              <span>{d.label}</span>
                              <time>{formatDate(d.date, lang)}</time>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {cert.secondary && (
                      <div>
                        <h3 className="md-h">{pick(cert.secondary.label, lang)}</h3>
                        <div className="gal two">
                          <button
                            type="button"
                            onClick={() =>
                              setLightbox({
                                list: [
                                  [cert.secondary!.src, pick(cert.secondary!.label, lang)],
                                ],
                                i: 0,
                              })
                            }
                            aria-label={t(
                              "Enlarge result sheet",
                              "Perbesar lembar hasil",
                              "放大成绩单",
                            )}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              loading="lazy"
                              src={cert.secondary.src}
                              alt={pick(cert.secondary.label, lang)}
                            />
                            <span className="cap">{pick(cert.secondary.label, lang)}</span>
                          </button>
                        </div>
                      </div>
                    )}
                    <div>
                      <h3 className="md-h">
                        {t("Skills verified", "Skill yang divalidasi", "验证掌握技能")}
                      </h3>
                      <div className="sk">
                        {cert.skills.map((s, idx) => (
                          <span style={{ "--i": idx } as React.CSSProperties} key={s + idx}>
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="md-foot">
                      {cert.url ? (
                        <a className="cta" href={cert.url} target="_blank" rel="noopener">
                          {t("Verify credential", "Verifikasi sertifikat", "验证证书真伪")}{" "}
                          <OpenGlyph />
                          <span className="sr">
                            {" "}
                            {t("(new tab)", "(tab baru)", "(新标签打开)")}
                          </span>
                        </a>
                      ) : (
                        <span className="soon">
                          {t(
                            "Verification link not available",
                            "Tautan verifikasi belum tersedia",
                            "暂无在线验证链接",
                          )}
                        </span>
                      )}
                      <div className="md-nav">
                        <button type="button" onClick={() => step(-1)}>
                          ← {t("Previous", "Sebelumnya", "上一项")}
                        </button>
                        <button type="button" onClick={() => step(1)}>
                          {t("Next", "Berikutnya", "下一项")} →
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {lightbox && (
        <Lightbox
          list={lightbox.list}
          i={lightbox.i}
          setI={(i) => setLightbox((prev) => (prev ? { ...prev, i } : prev))}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}

export { CheckIcon, ArrowIcon };
