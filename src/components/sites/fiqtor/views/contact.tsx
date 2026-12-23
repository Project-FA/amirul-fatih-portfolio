"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { formatWhatsApp, site, whatsappUrl } from "@/lib/fiqtor/site";
import { useLanguage, useUI, useCurrency, CURRENCIES } from "../providers";
import { useLiveTime } from "../hooks";
import { PageHeader } from "../cards";
import { SplitTitle } from "../common";
import { Icon } from "../icons";
import { FaqList } from "../home";

/* ------------------------------------------------------------------ */
/* Services with starting prices + currency selector                   */
/* ------------------------------------------------------------------ */

function ServicesPricing({ anchor }: { anchor?: string }) {
  const { lang } = useLanguage();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const t = (en: string, id: string, zh: string) =>
    lang === "zh" ? zh || en : lang === "en" ? en : id;

  return (
    <div className="svcv rv" id={anchor}>
      <div className="svc-currency-bar">
        <label
          htmlFor="svc-currency-select"
          style={{ fontSize: "0.82rem", color: "var(--muted)", fontWeight: 600 }}
        >
          {t("Currency / Country:", "Mata Uang / Negara:", "货币 / 地区结算:")}
        </label>
        <select
          id="svc-currency-select"
          className="svc-currency-select"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
        >
          {CURRENCIES.map((c) => (
            <option value={c.code} key={c.code}>
              {c.code} ({c.symbol}) — {c.country}
            </option>
          ))}
        </select>
      </div>
      {site.services.map((s) => {
        const title = s.title[lang] || s.title.en;
        const price = s.amountIDR
          ? formatPrice(s.amountIDR, s.periodSuffix)
          : s.from[lang] || s.from.en;
        const consult = t(
          "Consult this service",
          "Konsultasi layanan ini",
          "咨询此项服务",
        );
        return (
          <section
            className="svc"
            aria-labelledby={`svc-${s.slug}`}
            key={s.slug}
          >
            <h3 id={`svc-${s.slug}`}>{title}</h3>
            <p className="svc-desc">{s.desc[lang] || s.desc.en}</p>
            <p className="svc-meta">{s.meta[lang] || s.meta.en}</p>
            <div className="svc-foot">
              <b>{price}</b>
              <a
                className="svc-btn-wa"
                href={whatsappUrl(lang, title)}
                target="_blank"
                rel="noopener"
                aria-label={`${consult}: ${title} (WhatsApp)`}
              >
                <Icon name="whatsapp" size={15} />
                <span>{consult}</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Process steps                                                       */
/* ------------------------------------------------------------------ */

function ProcessSteps() {
  const { lang } = useLanguage();
  return (
    <div className="prc">
      {site.process.map((step) => (
        <div className="pr rv" key={step.title.en}>
          <h3>{step.title[lang] || step.title.en}</h3>
          <p>{step.desc[lang] || step.desc.en}</p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contact page                                                        */
/* ------------------------------------------------------------------ */

export function ContactView() {
  const { lang } = useLanguage();
  const { copy } = useUI();
  const time = useLiveTime(site.tz, site.tzLabel);
  const t = useCallback(
    (en: string, id: string, zh: string) =>
      lang === "zh" ? zh || en : lang === "en" ? en : id,
    [lang],
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState("");
  const [type, setType] = useState(() => site.contactTypes[0]?.en ?? "Web App");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "success" | "sending" | "error">("idle");
  const [note, setNote] = useState("");

  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const msgRef = useRef<HTMLTextAreaElement | null>(null);

  const composed = useMemo(
    () =>
      [
        t(
          `Hi, I'm ${name.trim() || "[name]"}.`,
          `Halo, saya ${name.trim() || "[nama]"}.`,
          `你好，我是 ${name.trim() || "[姓名]"}`,
        ),
        t(`Project type: ${type}.`, `Jenis proyek: ${type}.`, `项目类型: ${type}`),
        budget || timeline
          ? [
              budget && `${t("Budget", "Budget", "预算")}: ${budget}`,
              timeline && `${t("Timeline", "Waktu", "周期")}: ${timeline}`,
            ]
              .filter(Boolean)
              .join(" · ")
          : "",
        [email.trim() && `Email: ${email.trim()}`, wa.trim() && `WA: ${wa.trim()}`]
          .filter(Boolean)
          .join(" · "),
        "",
        message.trim() ||
          t(
            "[tell me about the idea]",
            "[ceritakan idemu]",
            "[请在此描述您的构想与需求]",
          ),
      ]
        .filter((e) => e !== "")
        .join("\n"),
    [name, email, wa, type, budget, timeline, message, t],
  );

  const completeness = useMemo(() => {
    const checks = [
      !!name.trim(),
      /\S+@\S+\.\S+/.test(email),
      message.trim().length > 9,
      !!budget,
      !!timeline,
      !!type,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [name, email, message, budget, timeline, type]);

  const circumference = 2 * Math.PI * 34;
  const meterHint =
    completeness < 50
      ? t(
          "Keep going — the more detail, the faster the reply",
          "Lanjutkan, makin lengkap makin cepat dibalas",
          "继续填写 — 信息越详尽，回复越精准迅速",
        )
      : completeness < 100
        ? t("Almost there", "Hampir selesai", "即将完成")
        : t("Complete. Ready to send!", "Lengkap. Siap dikirim!", "信息完整，随时可以发送！");

  const clearNote = () => {
    if (note) setNote("");
  };

  const validate = () => {
    const e: Record<string, string> = {};
    let ok = true;
    if (!name.trim()) {
      e.name = t("Name is required.", "Nama wajib diisi.", "请填写您的姓名");
      ok = false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      e.email = t(
        "That email does not look valid.",
        "Email belum valid.",
        "电子邮箱格式不正确",
      );
      ok = false;
    }
    if (message.trim().length < 10) {
      e.message = t(
        "Message needs at least 10 characters.",
        "Pesan minimal 10 karakter.",
        "需求描述至少需要 10 个字符",
      );
      ok = false;
    }
    setErrors(e);
    if (!ok) {
      setNote(
        t(
          "Check the highlighted fields.",
          "Periksa kolom yang ditandai.",
          "请检查高亮标注的输入项",
        ),
      );
      if (e.name) nameRef.current?.focus();
      else if (e.email) emailRef.current?.focus();
      else if (e.message) msgRef.current?.focus();
    }
    return ok;
  };

  const submit = () => {
    if (!validate()) return;
    const href = `https://wa.me/${site.wa}?text=${encodeURIComponent(composed)}`;
    window.open(href, "_blank", "noopener,noreferrer");
    setStatus("success");
    window.scrollTo({ top: 0, behavior: "auto" });
    setNote(
      t(
        "Opening WhatsApp with your composed message…",
        "Membuka WhatsApp dengan pesan yang sudah terisi…",
        "正在跳转至 WhatsApp…",
      ),
    );
  };

  const greeting = encodeURIComponent(
    t(
      `Hi ${site.name}! I found your site and would like to talk about a project.`,
      `Halo ${site.name}! Saya dari situs Anda dan ingin membahas proyek.`,
      `你好 ${site.name}！我浏览了你的个人网站，想和你沟通项目合作。`,
    ),
  );

  const socialHandle = (url: string, fallback: string) => {
    try {
      const path = new URL(url).pathname.split("/").filter(Boolean).pop();
      return path ? path.replace(/^@/, "") : fallback;
    } catch {
      return fallback;
    }
  };
  const igHandle = socialHandle(site.social.instagram, site.alias.toLowerCase());
  const ttHandle = socialHandle(site.social.tiktok, site.alias.toLowerCase());
  const ghHandle = socialHandle(site.social.github, site.github);
  const liHandle = socialHandle(site.social.linkedin, site.alias.toLowerCase());

  const cards = [
    {
      icon: "whatsapp",
      name: "WhatsApp",
      value: formatWhatsApp(site.wa),
      href: `https://wa.me/${site.wa}?text=${greeting}`,
      copy: formatWhatsApp(site.wa),
      primary: true,
      note: t(
        "Fastest reply · usually minutes · 08:00–22:00 WIB",
        "Balasan tercepat · biasanya beberapa menit · 08.00–22.00 WIB",
        "最快回复 · 通常数分钟内 · 08:00–22:00 WIB",
      ),
    },
    {
      icon: "mail",
      name: "Email",
      value: site.email,
      href: `mailto:${site.email}`,
      copy: site.email,
      note: t("Best for briefs & files", "Cocok untuk brief & lampiran", "适合详细需求简报与附件"),
    },
    {
      icon: "instagram",
      name: "Instagram",
      value: `@${igHandle}`,
      href: site.social.instagram,
      copy: site.social.instagram,
    },
    {
      icon: "tiktok",
      name: "TikTok",
      value: `@${ttHandle}`,
      href: site.social.tiktok,
      copy: site.social.tiktok,
    },
    {
      icon: "github",
      name: "GitHub",
      value: `@${ghHandle}`,
      href: site.social.github,
      copy: site.social.github,
    },
    {
      icon: "linkedin",
      name: "LinkedIn",
      value: `@${liHandle}`,
      href: site.social.linkedin,
      copy: site.social.linkedin,
    },
  ];
  const primary = cards.find((c) => c.primary)!;
  const others = cards.filter((c) => !c.primary);

  if (status === "success") {
    return (
      <div>
        <PageHeader
          crumb={t("Contact", "Kontak", "联系")}
          title={t("Message sent.", "Pesan terkirim.", "消息已发送")}
          lead={t(
            "Thanks for reaching out — a reply usually lands within 24 hours.",
            "Terima kasih sudah menghubungi, balasan biasanya dalam 24 jam.",
            "感谢您的联系 — 通常会在 24 小时内回复。",
          )}
        />
        <section className="sec pgsec">
          <div className="succ">
            <i aria-hidden="true">✓</i>
            <h2>{t("Talk soon.", "Sampai jumpa.", "期待与您交流。")}</h2>
            <p>
              {t(
                "Your brief is on its way. In the meantime, the AI assistant at the bottom-right can answer quick questions.",
                "Ringkasan Anda sedang dikirim. Sementara itu, asisten AI di kanan bawah bisa menjawab pertanyaan cepat.",
                "您的需求简报已送达。在此期间，右下角的 AI 助手也可以回答常见问题。",
              )}
            </p>
            <div
              style={{
                display: "flex",
                gap: ".7rem",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              <a
                className="btn-w btn-wa"
                href={`https://wa.me/${site.wa}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="whatsapp" size={18} />
                {t(
                  "Faster: continue on WhatsApp",
                  "Lebih cepat: lanjut lewat WhatsApp",
                  "更快捷：通过 WhatsApp 继续沟通",
                )}
              </a>
              <Link className="btn2" href="/projects">
                {t("Browse projects", "Lihat proyek", "浏览项目案例")}
              </Link>
              <button
                className="btn2"
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setName("");
                  setEmail("");
                  setWa("");
                  setMessage("");
                  setBudget("");
                  setTimeline("");
                  setErrors({});
                  requestAnimationFrame(() => {
                    document
                      .getElementById("main")
                      ?.scrollIntoView({ behavior: "smooth" });
                    nameRef.current?.focus({ preventScroll: true });
                  });
                }}
              >
                {t("Send another message", "Kirim pesan lain", "再发送一条消息")}
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const field = (value: string) => {
    clearNote();
    return value;
  };
  void field;

  return (
    <div>
      <PageHeader
        crumb={t("Contact", "Kontak", "联系")}
        title={t("Let’s talk.", "Ayo ngobrol.", "开启合作对话。")}
        lead={t(
          "WhatsApp is the fastest way to reach me — usually answered within minutes, 08:00–22:00 WIB. Prefer a form or email? Both are below.",
          "WhatsApp adalah jalur tercepat, biasanya dibalas dalam hitungan menit (08.00–22.00 WIB). Lebih suka form atau email? Keduanya tersedia di bawah.",
          "WhatsApp 是联系我的最快方式 — 08:00–22:00 WIB 通常几分钟内回复。也可以使用下方的表单或直接发送邮件。",
        )}
      >
        <>
          <div className="st rv">
            <span>
              <i />
              {t(
                "Open to learning & collaboration (placeholder status)",
                "Terbuka untuk belajar & kolaborasi (status placeholder)",
                "开放学习与交流机会（占位状态）",
              )}
            </span>
            <span>{time}</span>
            <span>
              {t(
                "Replies in English or Bahasa Indonesia",
                "Dibalas dalam bahasa Inggris atau Indonesia",
                "支持中文、英文及印尼语回复",
              )}
            </span>
          </div>
          <p className="cv-dl rv">
            <a
              href={lang === "en" ? site.resume.atsEn : site.resume.atsId}
              download
            >
              <Icon name="arrow" size={14} />
              {t("Download my CV (PDF)", "Unduh CV saya (PDF)", "下载个人简历 (PDF)")}
            </a>
            <span>
              {t(
                "Placeholder PDF — replace with your real CV.",
                "PDF placeholder — ganti dengan CV asli.",
                "占位 PDF — 请替换为真实简历。",
              )}
            </span>
          </p>
        </>
      </PageHeader>

      <section className="sec pgsec">
        <a
          className="ch ch-primary rv"
          href={primary.href}
          target="_blank"
          rel="noopener"
          aria-label={t("Chat on WhatsApp", "Chat lewat WhatsApp", "在 WhatsApp 上沟通")}
          data-cur={t("Chat", "Chat", "发起沟通")}
        >
          <span className="ic">
            <Icon name="whatsapp" size={26} />
          </span>
          <div className="ch-tx">
            <small>
              <i className="dot" aria-hidden="true" />
              {t("Most active channel", "Jalur paling aktif", "最活跃渠道")}
            </small>
            <b>{t("Chat on WhatsApp", "Chat lewat WhatsApp", "通过 WhatsApp 沟通")}</b>
            <span className="ch-val">{primary.value}</span>
            <span className="ch-note">{primary.note}</span>
          </div>
          <span className="ch-go" aria-hidden="true">
            {t("Open chat", "Buka chat", "打开对话")}
            <Icon name="arrow" size={18} />
          </span>
          <span className="sr">
            {t("(opens in a new tab)", "(terbuka di tab baru)", "(在新标签打开)")}
          </span>
        </a>

        <div className="cc">
          {others.map((c) => (
            <div className="ch rv" key={c.name}>
              <span className="ic">
                <Icon name={c.icon} />
              </span>
              <div>
                <small>{c.name}</small>
                <b>{c.value}</b>
                {c.note && <em className="ch-note">{c.note}</em>}
              </div>
              <a
                className="ca"
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener" : undefined}
                aria-label={`${t("Open", "Buka", "打开")} ${c.name}`}
                data-cur={t("Open", "Buka", "打开")}
              />
              <div className="ac2">
                <button
                  type="button"
                  aria-label={`${t("Copy", "Salin", "复制")} ${c.name}`}
                  onClick={() =>
                    void copy(c.copy, `${c.name} ${t("copied", "tersalin", "已复制")}`)
                  }
                >
                  <Icon name="copy" size={16} />{" "}
                  {t("Copy", "Salin", "复制")}
                </button>
              </div>
            </div>
          ))}
        </div>

        <SplitTitle
          as="h2"
          text={t("Tell me what you need.", "Ceritakan kebutuhanmu.", "告诉我您的具体需求。")}
          className="sub-h"
        />
        <nav
          className="pg-jump rv"
          aria-label={t("On this page", "Di halaman ini", "本页导航")}
        >
          <a href="#services">
            {t("Pricing", "Harga", "服务报价")} ↓
          </a>
        </nav>

        <div className="cf">
          <form
            id="contact-form"
            className="fm rv"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            {status === "error" && (
              <p className="recap" role="alert">
                {t(
                  "The message could not be delivered. You can copy it and send it via WhatsApp or email using the buttons below.",
                  "Pesan gagal terkirim. Salin pesannya lalu kirim lewat WhatsApp atau email dengan tombol di bawah.",
                  "消息发送失败。您可以复制内容，并通过下方的 WhatsApp 或邮件按钮直接发送。",
                )}
              </p>
            )}
            <div className="g2">
              <div>
                <label htmlFor="fn">{t("Name", "Nama", "您的姓名")}</label>
                <input
                  id="fn"
                  name="name"
                  ref={nameRef}
                  autoComplete="name"
                  required
                  placeholder={t("John Doe", "Nama lengkap", "您的称呼")}
                  aria-invalid={!!errors.name}
                  aria-describedby="en"
                  value={name}
                  onChange={(e) => {
                    clearNote();
                    setName(e.target.value);
                    if (errors.name)
                      setErrors((prev) => ({ ...prev, name: "" }));
                  }}
                />
                <div className="err" id="en" role="alert">
                  {errors.name}
                </div>
              </div>
              <div>
                <label htmlFor="fe">Email</label>
                <input
                  id="fe"
                  name="email"
                  type="email"
                  ref={emailRef}
                  autoComplete="email"
                  required
                  placeholder="name@example.com"
                  aria-invalid={!!errors.email}
                  aria-describedby="ee"
                  value={email}
                  onChange={(e) => {
                    clearNote();
                    setEmail(e.target.value);
                    if (errors.email)
                      setErrors((prev) => ({ ...prev, email: "" }));
                  }}
                />
                <div className="err" id="ee" role="alert">
                  {errors.email}
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="fw">
                WhatsApp <em>({t("optional", "opsional", "选填")})</em>
              </label>
              <input
                id="fw"
                name="wa"
                type="tel"
                autoComplete="tel"
                placeholder="08xxxxxxxxxx"
                value={wa}
                onChange={(e) => {
                  clearNote();
                  setWa(e.target.value);
                }}
              />
            </div>
            <div role="group" aria-labelledby="l1">
              <span className="lbl" id="l1">
                {t("Project type", "Jenis proyek", "项目类型")}
              </span>
              <div className="opts">
                {site.contactTypes.map((o) => {
                  const val = o.en;
                  return (
                    <button
                      type="button"
                      aria-pressed={type === val}
                      key={val}
                      onClick={() => {
                        clearNote();
                        setType(val);
                      }}
                    >
                      {o[lang] || o.en}
                    </button>
                  );
                })}
              </div>
            </div>
            <div role="group" aria-labelledby="l2">
              <span className="lbl" id="l2">
                {t("Budget estimate", "Perkiraan budget", "预算预估")}{" "}
                <em>({t("optional", "opsional", "选填")})</em>
              </span>
              <div className="opts">
                {site.budgets.map((o) => {
                  const val = o[lang] || o.en;
                  return (
                    <button
                      type="button"
                      aria-pressed={budget === val}
                      key={o.en}
                      onClick={() => {
                        clearNote();
                        setBudget(budget === val ? "" : val);
                      }}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
            <div role="group" aria-labelledby="l3">
              <span className="lbl" id="l3">
                {t("Timeline", "Target waktu", "期望周期")}{" "}
                <em>({t("optional", "opsional", "选填")})</em>
              </span>
              <div className="opts">
                {site.timelines.map((o) => {
                  const val = o[lang] || o.en;
                  return (
                    <button
                      type="button"
                      aria-pressed={timeline === val}
                      key={o.en}
                      onClick={() => {
                        clearNote();
                        setTimeline(timeline === val ? "" : val);
                      }}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label htmlFor="fm">
                {t("Tell me about the idea", "Ceritakan idemu", "详细描述您的项目想法")}
              </label>
              <textarea
                id="fm"
                name="message"
                ref={msgRef}
                maxLength={1500}
                required
                placeholder={t(
                  "Brief overview of your project, goals, or questions…",
                  "Jelaskan ringkasan proyek, tujuan, atau pertanyaanmu…",
                  "简要描述您的项目背景、目标或咨询问题…",
                )}
                aria-invalid={!!errors.message}
                aria-describedby="em cn"
                value={message}
                onChange={(e) => {
                  clearNote();
                  setMessage(e.target.value);
                  if (errors.message)
                    setErrors((prev) => ({ ...prev, message: "" }));
                }}
              />
              <div className="cnt2">
                <span className="err" id="em" role="alert">
                  {errors.message}
                </span>
                <span>{message.length} / 1500</span>
              </div>
            </div>
            <div className="submit-row">
              <button
                type="submit"
                className="btn-o submit-main"
                disabled={status === "sending"}
                aria-busy={status === "sending"}
              >
                <Icon name="whatsapp" size={18} />
                {t("Chat via WhatsApp", "Kirim via WhatsApp", "通过 WhatsApp 发送")}
              </button>
              <button
                type="button"
                className="btn2 submit-copy"
                onClick={() =>
                  void copy(composed, t("Message copied", "Pesan tersalin", "内容已复制"))
                }
              >
                <Icon name="copy" size={16} />{" "}
                {t("Copy message", "Salin pesan", "复制内容")}
              </button>
            </div>
            <p className="form-hint">
              {t(
                "Submitting opens a direct WhatsApp chat pre-filled with your project brief — nothing is sent until you press send there.",
                "Tombol kirim akan langsung membuka chat WhatsApp dengan pesan ringkasan proyek Anda. Pesan baru terkirim setelah Anda menekan kirim di WhatsApp.",
                "点击发送将直接唤起预填好项目需求的 WhatsApp 对话 — 需在聊天软件中点击发送才算发出。",
              )}
            </p>
            <p className="stat" role="status">
              {note}
            </p>
          </form>

          <aside
            className="pv rv"
            aria-label={t("Message preview", "Pratinjau pesan", "消息预览")}
          >
            <div className="pv-card">
              <div className="pv-h">
                <i />
                {t(
                  "Message preview — updates as you type",
                  "Pratinjau pesan (berubah saat kamu mengetik)",
                  "消息预览 — 实时同步输入",
                )}
              </div>
              <div className="pv-b">
                <div className="bub">{composed}</div>
              </div>
            </div>
            <div className="pv-card meter">
              <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
                <defs>
                  <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#9bb4ff" />
                    <stop offset="1" stopColor="#c4a3ff" />
                  </linearGradient>
                </defs>
                <g transform="rotate(-90 42 42)">
                  <circle className="bgc" cx="42" cy="42" r="34" />
                  <circle
                    className="fg"
                    cx="42"
                    cy="42"
                    r="34"
                    style={{
                      strokeDasharray: circumference,
                      strokeDashoffset: circumference * (1 - completeness / 100),
                    }}
                  />
                </g>
                <text
                  x="42"
                  y="48"
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="800"
                  fill="#fff"
                >
                  {completeness}%
                </text>
              </svg>
              <div>
                <b>{t("Form completeness", "Kelengkapan form", "表单完整度")}</b>
                <small>{meterHint}</small>
              </div>
            </div>
          </aside>
        </div>

        <SplitTitle
          as="h2"
          text={t("What it costs.", "Berapa biayanya.", "服务价格与预算说明。")}
          className="sub-h"
        />
        <p className="lead-sub rv">
          {t(
            "Each service in detail, with its starting price. Already sent a brief? Skip this — you will get a quote by reply.",
            "Setiap layanan dijelaskan lengkap beserta harga awalnya. Sudah kirim ringkasan? Lewati saja — Anda akan dapat penawaran lewat balasan.",
            "各项服务详情及起步价。如已提交需求表单，可跳过此部分 — 稍后将收到详细定制报价。",
          )}
        </p>
        <ServicesPricing anchor="services" />

        <SplitTitle
          as="h2"
          text={t("How it works.", "Cara kerjanya.", "标准合作交付流程。")}
          className="sub-h"
        />
        <ProcessSteps />

        <SplitTitle
          as="h2"
          text={t("Common questions.", "Pertanyaan umum.", "常见疑问与咨询。")}
          className="sub-h"
        />
        <FaqList />
      </section>
    </div>
  );
}
