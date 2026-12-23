"use client";

import { site, whatsappUrl } from "@/lib/fiqtor/site";
import { useLanguage } from "../providers";
import { PageHeader, WhatsAppGhost } from "../cards";
import { CertsArchive } from "../gallery";

export function CertificatesView() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  const total = site.certs.reduce((a, c) => a + c.count, 0);
  return (
    <div>
      <PageHeader
        crumb={t("Certificates", "Sertifikat", "专业证书")}
        title={t("Proof of learning.", "Bukti belajar.", "持续学习与专业实力印证。")}
        lead={t(
          `${total} credential${total === 1 ? "" : "s"} — verified course completions and learning records. ${site.certsFeatured.length} flagship credential${site.certsFeatured.length === 1 ? "" : "s"} shown first; the full archive is grouped by type so you can scan it in seconds.`,
          `${total} kredensial — sertifikat penyelesaian kursus dan catatan belajar terverifikasi. ${site.certsFeatured.length} kredensial unggulan ditampilkan lebih dulu; arsip lengkap dikelompokkan per jenis agar mudah dipindai.`,
          `共 ${total} 项认证 — 已验证的课程结业与学习记录。优先展示 ${site.certsFeatured.length} 项旗舰证书，完整归档按类型分组，便于快速浏览。`,
        )}
      >
        <WhatsAppGhost
          label={t(
            "Want this built for you?",
            "Ingin ini dikerjakan untuk Anda?",
            "想打造类似的高标准项目？",
          )}
          href={whatsappUrl(lang)}
        />
      </PageHeader>
      <CertsArchive
        all={site.certs}
        featured={site.certsFeatured}
        groups={site.certGroups}
      />
    </div>
  );
}
