"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent, ReactNode } from "react";
import { site, pad2, pick, truncateSentence, formatDate } from "@/lib/fiqtor/site";
import type { Cert, Project } from "@/types/fiqtor";
import { useCatalog, useLanguage } from "./providers";
import { ArrowIcon, CheckIcon, Icon } from "./icons";
import { SplitTitle } from "./common";

export function Section({
  id,
  kick,
  title,
  children,
}: {
  id?: string;
  kick: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="sec" id={id}>
      <div className="kick rv">{kick}</div>
      <SplitTitle text={title} className="sec-title" />
      {children}
    </section>
  );
}

export function Chip({ text }: { text: string }) {
  return <span className="chip">{text}</span>;
}

export function ProjectCard({
  p,
  i,
  big,
  extraClass = "",
}: {
  p: Project;
  i: number;
  big?: boolean;
  extraClass?: string;
}) {
  const router = useRouter();
  const { openFromCard } = useCatalog();
  const { lang } = useLanguage();
  const { t } = useLangTripleSafe(lang);
  const hasDetail = site.featuredProjects.some((x) => x.id === p.id);
  const href = hasDetail ? `/projects/${p.id}` : `/projects#${p.id}`;

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (hasDetail) router.push(href);
    else openFromCard("project", i, p.id);
  };

  return (
    <a
      className={`card pc rv${big ? " pc-big" : ""} ${extraClass}`}
      href={href}
      data-open={hasDetail ? undefined : "project"}
      data-cur={t("View", "Lihat", "查看")}
      onClick={onClick}
    >
      <div className="pc-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          loading="lazy"
          decoding="async"
          src={p.thumb}
          alt={`${pick(p.title, lang)} — screenshot`}
          width={1600}
          height={900}
        />
      </div>
      <div className="pc-b">
        <div className="pc-head">
          <span className="pc-n">
            {pad2(i + 1)} · {p.category}
          </span>
          <span className="meta">{pick(p.role, lang)}</span>
        </div>
        <h3>{pick(p.title, lang)}</h3>
        <p>{truncateSentence(pick(p.desc, lang))}</p>
        <div className="chips">
          {p.tags.slice(0, 4).map((tag) => (
            <Chip text={pick(tag, lang)} key={tag.en} />
          ))}
        </div>
      </div>
      <span className="go" aria-hidden="true">
        <ArrowIcon size={16} strokeWidth={1.9} />
      </span>
    </a>
  );
}

function useLangTripleSafe(lang: "en" | "id" | "zh") {
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  return { t };
}

export function CertCard({
  c,
  i,
  extraClass = "",
  list,
}: {
  c: Cert;
  i: number;
  extraClass?: string;
  list?: Cert[];
}) {
  const { openFromCard } = useCatalog();
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;

  return (
    <a
      className={`cert rv ${extraClass}`}
      href={`/certificates#${c.id}`}
      data-open="cert"
      data-cur={t("View", "Lihat", "查看")}
      onClick={(e) => {
        e.preventDefault();
        openFromCard("cert", i, c.id, list ?? site.certs);
      }}
    >
      <div className="ci">
        <span className="ci-kind">{pick(c.kind, lang)}</span>
        {c.count > 1 && (
          <span
            className="ci-count"
            title={
              lang === "zh"
                ? `此条目合并收录了 ${c.count} 份证书`
                : lang === "en"
                  ? `${c.count} certificates bundled in this entry`
                  : `${c.count} sertifikat digabung dalam entri ini`
            }
          >
            {c.count} {lang === "zh" ? "份证书" : lang === "en" ? "certs" : "sertifikat"}
            <span className="sr">
              {lang === "zh"
                ? `（${c.count} 份证书）`
                : lang === "en"
                  ? ` (${c.count} certificates bundled in this entry)`
                  : ` (${c.count} sertifikat digabung dalam entri ini)`}
            </span>
          </span>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          loading="lazy"
          decoding="async"
          src={c.img}
          alt={`Certificate — ${c.name} (${c.issuer.en})`}
          width={1200}
          height={900}
        />
      </div>
      <div className="cb">
        <span className="iss">
          {pick(c.issuer, lang)}
          {c.verified && (
            <span
              className="vf"
              title={
                lang === "zh"
                  ? "可在发证机构官方验证"
                  : lang === "en"
                    ? "Verifiable with the issuer"
                    : "Dapat diverifikasi ke penerbit"
              }
            >
              <CheckIcon size={11} />
              {t("Verified", "Terverifikasi", "已验证")}
            </span>
          )}
        </span>
        <h4>{c.name}</h4>
        <div className="chips">
          {c.tags.slice(0, 2).map((tag) => (
            <Chip text={pick(tag, lang)} key={tag.en} />
          ))}
        </div>
        <span className="yr">
          <span>{formatDate(c.date, lang)}</span>
          {c.url && (
            <span aria-hidden="true" className="yr-arrow">
              ↗
            </span>
          )}
        </span>
      </div>
    </a>
  );
}

export function PageHeader({
  crumb,
  title,
  lead,
  children,
}: {
  crumb: string;
  title: string;
  lead: string;
  children?: ReactNode;
}) {
  const { lang } = useLanguage();
  return (
    <div className="ph">
      <p className="bc rv">
        <Link href="/">{lang === "zh" ? "首页" : lang === "en" ? "Home" : "Beranda"}</Link> /{" "}
        {crumb}
      </p>
      <SplitTitle as="h1" text={title} />
      <p className="lead rv">{lead}</p>
      {children}
    </div>
  );
}

export function WhatsAppGhost({ label, href }: { label: string; href: string }) {
  const { lang } = useLanguage();
  const sr =
    lang === "zh" ? "（打开 WhatsApp）" : lang === "en" ? " (opens WhatsApp)" : " (membuka WhatsApp)";
  return (
    <p className="ph-cta rv">
      <a className="cta-ghost" href={href} target="_blank" rel="noopener">
        {label}
        <span className="sr">{sr}</span>
      </a>
    </p>
  );
}

export function ContactLink({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  if (href.startsWith("http")) {
    return (
      <a href={href} className={className} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

export { Icon };
