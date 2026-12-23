"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { formatWhatsApp, site } from "@/lib/fiqtor/site";
import type { Lang } from "@/types/fiqtor";
import { useLanguage } from "./providers";
import { Icon } from "./icons";

interface Msg {
  id: number;
  who: "u" | "b";
  text: string;
  error?: boolean;
}

function localAnswer(input: string, lang: Lang): string {
  const waText = formatWhatsApp(site.wa);
  const rules: [RegExp, Record<Lang, string>][] = [
    [
      /halo|hai|hi\b|hello|hey|你好|您好/i,
      {
        en: "Hi! Ask me about services, projects, or how to get in touch.",
        id: "Halo! Tanya saya soal layanan, proyek, atau cara menghubungi.",
        zh: "你好！欢迎向我咨询各项技术开发服务、实战项目案例或获取直连沟通方式。",
      },
    ],
    [
      /project|proyek|portfolio|karya|portofolio|项目|作品|案例/i,
      {
        en: `There are ${site.projects.length} projects on the Projects page: Roast Arena (browser game) and MSM Royal Furniture Catalog (static business site) — filter by category or search a tech name.`,
        id: `Ada ${site.projects.length} proyek di halaman Proyek: Roast Arena (game browser) dan Web Katalog Gebyok MSM Royal Furniture (situs bisnis statis) — filter per kategori atau cari nama teknologi.`,
        zh: `“项目”页面有 ${site.projects.length} 个项目：Roast Arena（浏览器游戏）和 MSM Royal Furniture 目录网站（静态商业网站）——支持按类别筛选或按技术关键词搜索。`,
      },
    ],
    [
      /service|layanan|jasa|build|bikin|buat|服务|定制|开发/i,
      {
        en: "This portfolio is still being filled in — services are placeholders. I can discuss web apps, AI experiments, automation, and data projects.",
        id: "Portofolio ini masih dalam pengisian — layanan masih placeholder. Saya bisa berdiskusi soal aplikasi web, eksperimen AI, otomasi, dan data.",
        zh: "此作品集尚在完善中 — 服务内容为占位。可以交流 Web 应用、AI 实验、自动化和数据项目。",
      },
    ],
    [
      /price|harga|cost|biaya|budget|价格|费用|报价|预算/i,
      {
        en: "Pricing is still a placeholder. Send a message through the contact form or WhatsApp and I will reply about what fits.",
        id: "Harga masih placeholder. Kirim pesan lewat form Kontak atau WhatsApp dan saya akan membalas apakah cocok.",
        zh: "价格仍为占位内容。通过联系表单或 WhatsApp 发送消息，我会回复是否合适。",
      },
    ],
    [
      /contact|kontak|whatsapp|wa\b|email|hubung|联系|邮箱|微信/i,
      {
        en: `Email: ${site.email}\nWhatsApp: ${waText}`,
        id: `Email: ${site.email}\nWhatsApp: ${waText}`,
        zh: `电子邮箱：${site.email}\nWhatsApp：${waText}`,
      },
    ],
    [
      /skill|stack|tech|teknologi|技术|技能|技术栈/i,
      {
        en: `Core stack: ${site.stack.slice(0, 8).join(", ")}, plus other tools as needed.`,
        id: `Stack utama: ${site.stack.slice(0, 8).join(", ")}, plus integrasi AI.`,
        zh: `核心技术栈：${site.stack.slice(0, 8).join("、")}，以及前沿 AI 方案集成。`,
      },
    ],
  ];
  const hit = rules.find(([re]) => re.test(input));
  if (hit) return hit[1][lang] || hit[1].en;
  return lang === "zh"
    ? `该问题建议直接与我沟通更高效 — WhatsApp ${waText} 或发送邮件至 ${site.email}。`
    : lang === "en"
      ? `That one is quicker to answer directly — WhatsApp ${waText} or email ${site.email}.`
      : `Pertanyaan itu lebih cepat dijawab langsung melalui WhatsApp ${waText} atau email ${site.email}.`;
}

function renderRich(
  text: string,
  onNavigate: (href: string) => void,
): ReactNode[] {
  const re =
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)|\*\*([^*]+)\*\*/g;
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    if (m[1] && m[2]) {
      const href = m[2];
      const internal = href.startsWith("/");
      out.push(
        <a
          key={key++}
          href={href}
          target={internal ? undefined : "_blank"}
          rel={internal ? undefined : "noopener noreferrer"}
          style={{ textDecoration: "underline", color: "inherit" }}
          onClick={(e) => {
            if (internal) {
              e.preventDefault();
              onNavigate(href);
            }
          }}
        >
          {m[1]}
        </a>,
      );
    } else if (m[3]) {
      out.push(<strong key={key++}>{m[3]}</strong>);
    }
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Dots() {
  return (
    <span className="dots">
      <span />
      <span />
      <span />
    </span>
  );
}

export function ChatWidget() {
  const { lang } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const seq = useRef(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const greeting = useCallback((): Msg => {
    const text =
      lang === "zh"
        ? `你好！我是 ${site.alias} 的 AI 智能助手。你可以向我咨询服务报价、项目案例或联系方式。`
        : lang === "en"
          ? `Hi! I'm ${site.alias}'s AI assistant. Ask me about services, projects, or contact details.`
          : `Halo! Saya asisten AI ${site.alias}. Tanya soal layanan, proyek, atau kontak.`;
    return { id: ++seq.current, who: "b", text };
  }, [lang]);

  const setOpenChat = useCallback(
    (v: boolean) => {
      setOpen(v);
      if (v) {
        setMsgs((prev) => (prev.length ? prev : [greeting()]));
        setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 350);
      }
    },
    [greeting],
  );

  const toggle = useCallback(() => setOpenChat(!open), [open, setOpenChat]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      setInput("");
      const userMsg: Msg = { id: ++seq.current, who: "u", text };
      const botId = ++seq.current;
      setMsgs((prev) => [...prev, userMsg, { id: botId, who: "b", text: "" }]);
      setBusy(true);
      // Local rule-based reply (the original site falls back to this when no API base is configured).
      await new Promise((r) => setTimeout(r, 260));
      setMsgs((prev) =>
        prev.map((m) => (m.id === botId ? { ...m, text: localAnswer(text, lang) } : m)),
      );
      setBusy(false);
    },
    [busy, lang],
  );

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const quick = useMemo(
    () =>
      lang === "zh"
        ? ["你能开发什么？", "展示项目案例", "经历与简历", "如何联系你？"]
        : lang === "en"
          ? ["What can you build?", "Show me projects", "Experience & CV", "How do I contact you?"]
          : ["Bisa buat apa saja?", "Lihat proyek", "Pengalaman & CV", "Cara menghubungi"],
    [lang],
  );

  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;

  return (
    <>
      <span
        className="chat-tip"
        style={{ display: open ? "none" : undefined }}
        aria-hidden="true"
      >
        {t("Ask my AI 👋", "Tanya AI saya 👋", "问问我的 AI 👋")}
      </span>
      <button
        className="chat-fab"
        type="button"
        aria-label={t("Open AI assistant", "Buka asisten AI", "打开 AI 助手")}
        aria-expanded={open}
        onClick={toggle}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12a8 8 0 0 1-11.6 7.1L3 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
      </button>
      <div
        className={`chat${open ? " open" : ""}`}
        role="dialog"
        aria-label={t("AI assistant", "Asisten AI", "AI 助手")}
      >
        <div className="ch-h">
          <i />
          {t("AI assistant", "Asisten AI", "AI 智能助手")}
          {msgs.length > 1 && (
            <button
              type="button"
              title={t("Reset chat", "Reset chat", "重置对话")}
              aria-label={t("Reset chat", "Reset chat", "重置对话")}
              onClick={() => setMsgs([greeting()])}
              style={{ marginLeft: "auto", fontSize: ".95rem" }}
            >
              ↺
            </button>
          )}
          <button
            type="button"
            aria-label={t("Close", "Tutup", "关闭")}
            onClick={() => setOpen(false)}
            style={msgs.length > 1 ? { marginLeft: 0 } : undefined}
          >
            ×
          </button>
        </div>
        <div className="ch-b" ref={listRef} aria-live="polite">
          {msgs.map((m) => (
            <div
              className={`msg ${m.who}${m.error ? " err" : ""}`}
              style={{ whiteSpace: "pre-wrap" }}
              key={m.id}
            >
              {m.text ? (
                renderRich(m.text, (href) => {
                  setOpen(false);
                  router.push(href);
                })
              ) : m.who === "b" && busy ? (
                <Dots />
              ) : null}
            </div>
          ))}
        </div>
        {msgs.length < 2 && (
          <div className="qr">
            {quick.map((q) => (
              <button type="button" key={q} onClick={() => void send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        <form
          className="ch-f"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <input
            ref={inputRef}
            placeholder={t("Ask anything…", "Tulis pertanyaan…", "随时提问…")}
            autoComplete="off"
            aria-label={t("Question", "Pertanyaan", "提问")}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1200}
          />
          <button
            aria-label={t("Send", "Kirim", "发送")}
            disabled={busy || !input.trim()}
            type="submit"
          >
            <Icon name="arrow" size={18} />
          </button>
        </form>
      </div>
    </>
  );
}
