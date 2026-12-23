"use client";

import { useMemo, useState } from "react";
import { pick } from "@/lib/fiqtor/site";
import type { Cert, CertGroup, Project } from "@/types/fiqtor";
import { useLanguage } from "./providers";
import { CertCard, ProjectCard } from "./cards";

const tr = (lang: string, en: string, id: string, zh: string) =>
  lang === "zh" ? zh || en : lang === "en" ? en : id;

export function ProjectsFilter({ list }: { list: Project[] }) {
  const { lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const filters = useMemo(() => {
    const collect = (key: "en" | "id" | "zh") =>
      Array.from(new Set(list.map((p) => p.category || p.tags.map((t) => t[key] || t.en).join(""))))
        .filter(Boolean);
    void collect;
    const categories = Array.from(new Set(list.map((p) => p.category)));
    return ["All", ...categories];
  }, [list]);

  const filter = filters[Math.min(active, filters.length - 1)] ?? "All";
  void tr;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list
      .map((p, i) => [p, i] as const)
      .filter(([p]) => {
        if (filter !== "All" && p.category !== filter) return false;
        if (!q) return true;
        return (
          pick(p.title, lang).toLowerCase().includes(q) ||
          p.skills.join(" ").toLowerCase().includes(q) ||
          p.tags.map((t) => t[lang]).join(" ").toLowerCase().includes(q)
        );
      });
  }, [list, filter, query, lang]);

  return (
    <section className="sec pgsec">
      <div className="tools rv">
        <div className="flt" role="group" aria-label="Filter">
          {filters.map((f, idx) => (
            <button
              type="button"
              aria-pressed={idx === active}
              onClick={() => setActive(idx)}
              key={f}
            >
              {f === "All" ? tr(lang, "All", "Semua", "全部") : f}
            </button>
          ))}
        </div>
        <label className="srch">
          <span className="sr">{tr(lang, "Search", "Cari", "搜索")}</span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            placeholder={tr(
              lang,
              "Search name or tech…",
              "Cari nama atau teknologi…",
              "搜索名称或技术…",
            )}
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      <p className="cnt" aria-live="polite">
        {filtered.length} {tr(lang, "projects", "proyek", "个项目")}{" "}
        {tr(lang, "shown", "ditampilkan", "显示")}
      </p>
      {filtered.length === 0 ? (
        <div className="empty">
          {tr(
            lang,
            "Nothing matches that search. Try another keyword.",
            "Tidak ada yang cocok. Coba kata kunci lain.",
            "无匹配结果。请尝试其他关键词。",
          )}
        </div>
      ) : (
        <div className="pg">
          {filtered.map(([p, i]) => (
            <ProjectCard p={p} i={i} extraClass="item-in in" key={p.id} />
          ))}
        </div>
      )}
    </section>
  );
}

function CertGroupBlock({
  id,
  title,
  desc,
  certs,
}: {
  id: string;
  title: string;
  desc?: string;
  certs: Cert[];
}) {
  if (!certs.length) return null;
  return (
    <div className="cgroup" id={`cert-${id}`}>
      <div className="cgroup-h">
        <h3>{title}</h3>
        <span>{certs.length}</span>
      </div>
      {desc && <p className="cgroup-d">{desc}</p>}
      <div className="cg">
        {certs.map((c, idx) => (
          <CertCard c={c} i={idx} extraClass="item-in in" list={certs} key={c.id} />
        ))}
      </div>
    </div>
  );
}

export function CertsArchive({
  all,
  featured,
  groups,
}: {
  all: Cert[];
  featured: Cert[];
  groups: CertGroup[];
}) {
  const { lang } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const searching = query.trim().length > 0 || verifiedOnly;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((c) => {
      if (verifiedOnly && !c.verified) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.issuer.en.toLowerCase().includes(q) ||
        c.skills.join(" ").toLowerCase().includes(q) ||
        pick(c.kind, lang).toLowerCase().includes(q)
      );
    });
  }, [all, query, verifiedOnly, lang]);

  const grouped = useMemo(() => {
    const used = new Set<string>();
    const sections = groups.map((g) => {
      const list = filtered.filter((c) => g.ids.includes(c.id));
      list.forEach((c) => used.add(c.id));
      return { group: g, list };
    });
    return { sections, rest: filtered.filter((c) => !used.has(c.id)) };
  }, [filtered, groups]);

  return (
    <section className="sec pgsec">
      <div className="tools rv">
        <label className="srch">
          <span className="sr">{tr(lang, "Search", "Cari", "搜索")}</span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <input
            type="search"
            placeholder={tr(
              lang,
              "Search issuer, topic, or type…",
              "Cari penerbit, topik, atau jenis…",
              "搜索颁发机构、主题或类型…",
            )}
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="flt" role="group" aria-label={tr(lang, "Filters", "Filter", "筛选")}>
          <button
            type="button"
            aria-pressed={verifiedOnly}
            onClick={() => setVerifiedOnly((v) => !v)}
          >
            {tr(lang, "Verified only", "Hanya terverifikasi", "仅已验证")}
          </button>
        </div>
      </div>
      <p className="cnt" aria-live="polite">
        {searching ? (
          <>
            {filtered.length} {tr(lang, "certificates shown", "sertifikat ditampilkan", "个证书显示")}
          </>
        ) : (
          <>
            {featured.length}{" "}
            {tr(lang, "flagship credentials shown", "kredensial unggulan ditampilkan", "个旗舰证书显示")} ·{" "}
            {tr(
              lang,
              `${all.length} in the full record`,
              `${all.length} di arsip lengkap`,
              `完整记录中有 ${all.length} 个`,
            )}
          </>
        )}
      </p>
      {filtered.length === 0 ? (
        <div className="empty">
          {tr(
            lang,
            "Nothing matches that search. Try another keyword.",
            "Tidak ada yang cocok. Coba kata kunci lain.",
            "无匹配结果。请尝试其他关键词。",
          )}
        </div>
      ) : searching ? (
        <CertGroupBlock
          id="results"
          title={tr(lang, "Results", "Hasil", "结果")}
          certs={filtered}
        />
      ) : (
        <>
          <CertGroupBlock
            id="flagship"
            title={tr(lang, "Flagship credentials", "Kredensial unggulan", "旗舰证书")}
            certs={featured}
          />
          {expanded ? (
            <div id="cert-archive">
              <nav
                className="cgroup-nav"
                aria-label={tr(lang, "Jump to category", "Lompat ke kategori", "跳转到类别")}
              >
                {groups.map((g) => (
                  <a href={`#cert-${g.id}`} key={g.id}>
                    {pick(g.label, lang)} · {g.ids.length}
                  </a>
                ))}
              </nav>
              {grouped.sections.map(({ group, list }) => (
                <CertGroupBlock
                  id={group.id}
                  title={pick(group.label, lang)}
                  desc={pick(group.desc, lang)}
                  certs={list}
                  key={group.id}
                />
              ))}
              {grouped.rest.length > 0 && (
                <CertGroupBlock
                  id="other"
                  title={tr(lang, "Other", "Lainnya", "其他")}
                  certs={grouped.rest}
                />
              )}
              <div className="cmore">
                <button
                  type="button"
                  className="btn2"
                  onClick={() => setExpanded(false)}
                  aria-expanded="true"
                  aria-controls="cert-archive-more"
                >
                  {tr(
                    lang,
                    "Collapse back to the highlights",
                    "Kembali ke ringkasan",
                    "收起回到精选",
                  )}{" "}
                  ↑
                </button>
              </div>
            </div>
          ) : (
            <div className="cmore rv">
              <p>
                {all.length - featured.length > 0
                  ? tr(
                      lang,
                      `The remaining ${all.length - featured.length} records are grouped by type — competitions, courses, events, language tests.`,
                      `${all.length - featured.length} catatan lainnya dikelompokkan per jenis: kompetisi, kursus, event, tes bahasa.`,
                      `其余 ${all.length - featured.length} 条记录按类型分组 — 竞赛、课程、活动、语言测试。`,
                    )
                  : tr(
                      lang,
                      "Every record is shown above. Open the archive to view it grouped by type.",
                      "Semua catatan sudah ditampilkan di atas. Buka arsip untuk melihatnya berdasarkan jenis.",
                      "以上已展示全部记录。打开归档可按类型查看。",
                    )}
              </p>
              <button
                type="button"
                className="btn2"
                onClick={() => setExpanded(true)}
                aria-expanded="false"
                aria-controls="cert-archive-more"
              >
                {tr(
                  lang,
                  `Show all ${all.length} certificate${all.length === 1 ? "" : "s"}`,
                  `Lihat semua ${all.length} sertifikat`,
                  `显示全部 ${all.length} 个证书`,
                )}{" "}
                →
              </button>
              <div className="cgroup-nav" id="cert-archive-more" aria-hidden="false">
                {groups.map((g) => (
                  <span key={g.id}>
                    {pick(g.label, lang)} · {g.ids.length}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      <p className="cnote">
        <span className="cnote-i" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4.5 12.5l5 5 10-11" />
          </svg>
        </span>
        {tr(
          lang,
          `"Verified" means the credential carries a public verification link, or comes from a national certification body.`,
          `"Terverifikasi" berarti kredensial punya tautan verifikasi publik, atau diterbitkan lembaga sertifikasi nasional.`,
          `"已验证"意味着该证书附有公开验证链接，或由国家认证机构颁发。`,
        )}
      </p>
    </section>
  );
}
