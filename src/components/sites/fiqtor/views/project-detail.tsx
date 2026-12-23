"use client";

import Link from "next/link";
import { site, pick, whatsappUrl } from "@/lib/fiqtor/site";
import type { Project } from "@/types/fiqtor";
import { useLanguage } from "../providers";

export function ProjectDetailView({
  project,
  prev,
  next,
}: {
  project: Project;
  prev?: Project;
  next?: Project;
}) {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const title = pick(project.title, lang);
  const cover = project.gallery[0]?.src ?? project.thumb;
  const shots = project.gallery.slice(1);

  return (
    <div className="pd">
      <div className="ph">
        <p className="bc rv">
          <Link href="/">{t("Home", "Beranda", "首页")}</Link> /{" "}
          <Link href="/projects">{t("Projects", "Proyek", "项目")}</Link> /{" "}
          {project.category}
        </p>
        <h1>{title}</h1>
        <p className="lead rv">{pick(project.desc, lang)}</p>
        <div className="pd-meta rv">
          <span className="chip">{project.category}</span>
          <span className="chip">{project.year}</span>
          <span className="chip">{pick(project.role, lang)}</span>
        </div>
        <div className="ph-cta rv pd-actions">
          {project.url && (
            <a
              className="cta pd-btn-live"
              href={project.url}
              target="_blank"
              rel="noopener"
            >
              <span>{t("View live", "Lihat langsung", "查看线上")}</span>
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
              >
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
              <span className="sr">
                {" "}
                {t("(opens in a new tab)", "(membuka tab baru)", "(在新标签打开)")}
              </span>
            </a>
          )}
          {project.repo && (
            <a
              className="pd-btn-inquiry"
              href={project.repo}
              target="_blank"
              rel="noopener"
            >
              <span>{t("Source code", "Kode sumber", "源代码")}</span>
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
              >
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
              <span className="sr">
                {" "}
                {t("(opens in a new tab)", "(membuka tab baru)", "(在新标签打开)")}
              </span>
            </a>
          )}
          <a
            className="pd-btn-inquiry"
            href={whatsappUrl(lang, title)}
            target="_blank"
            rel="noopener"
          >
            <span>
              {t("Want something like this?", "Ingin yang seperti ini?", "想要类似的项目?")}
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            <span className="sr">
              {" "}
              {t("(opens WhatsApp)", "(membuka WhatsApp)", "(打开 WhatsApp)")}
            </span>
          </a>
        </div>
      </div>

      <section
        className="sec pd-body"
        aria-label={t("Screenshots", "Cuplikan layar", "屏幕截图")}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="pd-cover rv"
          src={cover}
          alt={`${title} | ${t("screenshot", "cuplikan", "截图")}`}
          width={1600}
          height={900}
          decoding="async"
        />
        {shots.length > 0 && (
          <ul className="pd-shots">
            {shots.map((g) => (
              <li className="rv" key={g.src}>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={g.src}
                    alt={`${title}: ${pick(g.caption, lang)}`}
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>{pick(g.caption, lang)}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="sec pd-stack" aria-labelledby="pd-stack-h">
        <h2 id="pd-stack-h" className="rv">
          {t("Built with", "Dibangun dengan", "构建技术")}
        </h2>
        <ul className="chips rv">
          {project.skills.map((s) => (
            <li className="chip" key={s}>
              {s}
            </li>
          ))}
        </ul>
        {project.tags.length > 0 && (
          <>
            <h2 className="rv" style={{ marginTop: "2rem" }}>
              {t("What it does", "Yang dikerjakan", "功能特性")}
            </h2>
            <ul className="chips rv">
              {project.tags.map((tag, i) => (
                <li className="chip" key={i}>
                  {pick(tag, lang)}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="sec pd-foot">
        <nav
          className="pd-nav"
          aria-label={t("More projects", "Proyek lain", "更多项目")}
        >
          {prev ? (
            <Link href={`/projects/${prev.id}`} className="pd-nav-link">
              <small>{t("Previous", "Sebelumnya", "上一个")}</small>
              <span>{pick(prev.title, lang)}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/projects/${next.id}`}
              className="pd-nav-link pd-nav-next"
            >
              <small>{t("Next", "Berikutnya", "下一个")}</small>
              <span>{pick(next.title, lang)}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
        <p className="pd-all">
          <Link className="btn2" href="/projects">
            {t(
              `All ${site.projects.length} projects`,
              `Semua ${site.projects.length} proyek`,
              `全部 ${site.projects.length} 个项目`,
            )}{" "}
            →
          </Link>
        </p>
      </section>
    </div>
  );
}
