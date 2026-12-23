"use client";

import { site, whatsappUrl } from "@/lib/fiqtor/site";
import { useLanguage } from "../providers";
import { PageHeader, WhatsAppGhost } from "../cards";
import { ProjectsFilter } from "../gallery";

export function ProjectsView() {
  const { lang } = useLanguage();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;
  return (
    <div>
      <PageHeader
        crumb={t("Projects", "Proyek", "项目")}
        title={t("Selected work.", "Karya pilihan.", "精选项目成果。")}
        lead={t(
          `Browser games and static business sites — ${site.projects.length} real projects built with vanilla JavaScript, HTML, and CSS, complete with screenshots and public source code.`,
          `Game browser dan situs bisnis statis — ${site.projects.length} proyek asli yang dibangun dengan JavaScript vanilla, HTML, dan CSS, lengkap dengan tangkapan layar dan kode sumber publik.`,
          `浏览器游戏与静态商业网站 — ${site.projects.length} 个真实项目，使用原生 JavaScript、HTML 与 CSS 构建，附带截图与公开源代码。`,
        )}
      >
        <WhatsAppGhost
          label={t(
            "Not sure where to start? Ask.",
            "Bingung mulai dari mana? Tanya saja.",
            "不知道从何开始？欢迎随时咨询。",
          )}
          href={whatsappUrl(lang)}
        />
      </PageHeader>
      <ProjectsFilter list={site.projects} />
    </div>
  );
}
