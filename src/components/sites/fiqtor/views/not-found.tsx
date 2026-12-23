"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { site, pick, whatsappUrl } from "@/lib/fiqtor/site";
import { useLanguage } from "../providers";
import { SplitTitle } from "../common";

const PAGES = [
  {
    to: "/",
    en: "Home",
    id: "Beranda",
    zh: "首页",
    note: { en: "Hero, services & highlights", id: "Hero, layanan & unggulan", zh: "主视觉、服务与亮点" },
  },
  {
    to: "/projects",
    en: "Projects",
    id: "Proyek",
    zh: "项目",
    note: {
      en: `${site.projects.length} case studies`,
      id: `${site.projects.length} studi kasus`,
      zh: `${site.projects.length} 个案例`,
    },
  },
  {
    to: "/certificates",
    en: "Certificates",
    id: "Sertifikat",
    zh: "证书",
    note: {
      en: `${site.certs.length} credentials`,
      id: `${site.certs.length} kredensial`,
      zh: `${site.certs.length} 个证书`,
    },
  },
  {
    to: "/career",
    en: "Career",
    id: "Karier",
    zh: "经历",
    note: { en: "Timeline & roles", id: "Linimasa & peran", zh: "时间线与角色" },
  },
  {
    to: "/contact",
    en: "Contact",
    id: "Kontak",
    zh: "联系",
    note: { en: "Replies within 24h", id: "Dibalas < 24 jam", zh: "24小时内回复" },
  },
];

export function NotFoundView() {
  const { lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [shownUrl, setShownUrl] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShownUrl(window.location.pathname + window.location.search);
  }, []);
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;

  const q = query.trim().toLowerCase();
  const projects = useMemo(() => {
    if (!q) return site.projects.filter((p) => p.featured).slice(0, 6);
    return site.projects
      .filter((p) =>
        [
          pick(p.title, lang),
          p.category,
          p.skills.join(" "),
          p.tags.map((x) => x.en).join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 8);
  }, [q, lang]);
  const certs = useMemo(() => {
    if (!q) return site.certs.filter((c) => c.featured).slice(0, 6);
    return site.certs
      .filter((c) =>
        [c.name, c.issuer.en, c.skills.join(" "), pick(c.kind, lang)]
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 8);
  }, [q, lang]);

  return (
    <div className="nf">
      <section className="nf-hero">
        <div className="nf-mark" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.webp" alt="" width={120} height={120} />
        </div>
        <p className="nf-code">
          <span>404</span>
          {t("Page not found", "Halaman tidak ditemukan", "页面未找到")}
        </p>
        <SplitTitle
          as="h1"
          className="nf-title"
          text={t(
            "This path leads nowhere.",
            "Jalur ini tidak ada.",
            "此路径无内容.",
          )}
        />
        <p className="nf-lead">
          {t(
            "The link is broken, or the page moved. Nothing is lost — pick a destination below, or search the archive.",
            "Tautannya rusak, atau halamannya sudah pindah. Tidak ada yang hilang, silakan pilih tujuan di bawah atau cari di arsip.",
            "链接已失效, 或页面已移动. 没有任何丢失 — 选择下方目的地, 或搜索档案.",
          )}
        </p>
        {shownUrl && shownUrl !== "/" && (
          <p className="nf-url">
            <span>{t("Requested URL", "URL yang diminta", "请求的 URL")}</span>
            <code>{shownUrl}</code>
          </p>
        )}
        <div className="nf-actions">
          <Link className="cta" href="/">
            {t("Back to home", "Kembali ke beranda", "返回首页")}
          </Link>
          <a
            className="btn2"
            href={whatsappUrl(lang)}
            target="_blank"
            rel="noopener"
          >
            {t("Report it on WhatsApp", "Laporkan via WhatsApp", "在 WhatsApp 上报告")}
          </a>
        </div>
        <label className="nf-search">
          <span className="sr">
            {t(
              "Search projects and certificates",
              "Cari proyek dan sertifikat",
              "搜索项目和证书",
            )}
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(
              "Search projects, tech, or certificates…",
              "Cari proyek, teknologi, atau sertifikat…",
              "搜索项目, 技术, 或证书…",
            )}
            autoComplete="off"
          />
        </label>
      </section>

      <section className="nf-grid" aria-label={t("Main pages", "Halaman utama", "主要页面")}>
        {PAGES.map((p, n) => (
          <Link
            href={p.to}
            className="nf-card"
            style={{ "--i": n } as CSSProperties}
            key={p.to}
          >
            <span>{String(n + 1).padStart(2, "0")}</span>
            <b>{lang === "zh" ? p.zh : lang === "id" ? p.id : p.en}</b>
            <small>
              {lang === "zh" ? p.note.zh : lang === "id" ? p.note.id : p.note.en}
            </small>
          </Link>
        ))}
      </section>

      <section className="nf-more">
        <h2 className="nf-h">
          {q
            ? t(
                `Matches for "${query.trim()}"`,
                `Hasil untuk "${query.trim()}"`,
                `"${query.trim()}" 的匹配结果`,
              )
            : t("Popular work", "Karya populer", "热门作品")}
        </h2>
        {projects.length === 0 && certs.length === 0 && (
          <p className="nf-empty">
            {t(
              "Nothing matches that search. Try a tech name, a project, or a certificate.",
              "Tidak ada yang cocok. Coba nama teknologi, proyek, atau sertifikat.",
              "无匹配结果. 请尝试技术名称, 项目, 或证书.",
            )}
          </p>
        )}
        {projects.length > 0 && (
          <ul className="nf-list">
            {projects.map((p) => (
              <li key={p.id}>
                <Link href={`/projects#${p.id}`}>
                  <span>{p.category}</span>
                  <b>{pick(p.title, lang)}</b>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {certs.length > 0 && (
          <ul className="nf-list">
            {certs.map((c) => (
              <li key={c.id}>
                <Link href={`/certificates#${c.id}`}>
                  <span>{pick(c.issuer, lang)}</span>
                  <b>{c.name}</b>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
