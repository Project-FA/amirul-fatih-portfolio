"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const SEEN_KEY = "portfolio.seen";
const HOLD_MS = 2000;
const EASE = "cubic-bezier(.16,1,.3,1)";
const LOADER_WORD = "FA PROJECT";

function LoaderWordText() {
  return (
    <>
      <span className="fiqtor-loader__part">FA</span>{" "}
      <span className="fiqtor-loader__part">PROJECT</span>
    </>
  );
}

/**
 * First-visit preloader for the home page, matching the source site:
 * wordmark with masked fill + scanline ghosts, progress bar, then a
 * staggered 6-column curtain lift. Shown once per session.
 */
export function Loader() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLElement | null>(null);
  const colsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (pathname !== "/") {
      document.documentElement.classList.remove("ld");
      return;
    }
    let seen = true;
    try {
      seen = !!sessionStorage.getItem(SEEN_KEY);
    } catch {
      /* ignore */
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
      document.documentElement.classList.remove("ld");
      try {
        if (!reduced) sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* ignore */
      }
      return;
    }

    let cancelled = false;
    const root = document.documentElement;
    root.classList.add("ld");
    document.body.classList.add("nosc");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(true);

    const start = performance.now();
    let raf = 0;
    let progress = 0;
    const cols = () => Array.from(colsRef.current?.children ?? []) as HTMLElement[];

    const finish = async () => {
      if (cancelled) return;
      const word = wordRef.current;
      if (word) {
        word.style.setProperty("--e", "110%");
        word.setAttribute("aria-valuenow", "100");
      }
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
      await new Promise((r) => setTimeout(r, 350));
      if (cancelled) return;
      if (word) {
        const fade = word.animate(
          [
            { opacity: 1, transform: "none" },
            { opacity: 0, transform: "translateY(-36px)" },
          ],
          { duration: 420, easing: "ease", fill: "forwards" },
        );
        await fade.finished.catch(() => undefined);
      }
      if (cancelled) return;
      cols().forEach((c) => (c.style.transformOrigin = "top"));
      const anims = cols().map((c, i) => {
        const a = c.animate(
          [{ transform: "scaleY(1)" }, { transform: "scaleY(0)" }],
          { duration: 800, delay: i * 65, easing: EASE, fill: "forwards" },
        );
        return a.finished.catch(() => undefined);
      });
      await Promise.all(anims);
      if (cancelled) return;
      root.classList.remove("ld");
      document.body.classList.remove("nosc");
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* ignore */
      }
      setActive(false);
    };

    const tick = (now: number) => {
      if (cancelled) return;
      const t = now - start;
      const target = Math.min(90, (t / HOLD_MS) * 90);
      progress += (target - progress) * 0.14;
      const word = wordRef.current;
      if (word) {
        word.style.setProperty("--e", `${(progress * 1.1).toFixed(2)}%`);
        word.setAttribute("aria-valuenow", String(Math.round(progress)));
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress / 100})`;
      if (t >= HOLD_MS && progress > 0.6) {
        void finish();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      root.classList.remove("ld");
      document.body.classList.remove("nosc");
    };
  }, [pathname]);

  if (!active) return null;

  return (
    <div
      className="pt on ld"
      aria-hidden="true"
      style={{ display: "block", pointerEvents: "auto" }}
    >
      <div className="pt-cols" ref={colsRef}>
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="pt-ld" ref={wordRef} role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <div className="fiqtor-loader__word" aria-label={LOADER_WORD}>
          <span className="fiqtor-loader__outline" aria-hidden="true"><LoaderWordText /></span>
          <span className="fiqtor-loader__layer fiqtor-loader__ghost fiqtor-loader__ghost--b" aria-hidden="true"><LoaderWordText /></span>
          <span className="fiqtor-loader__layer fiqtor-loader__ghost fiqtor-loader__ghost--a" aria-hidden="true"><LoaderWordText /></span>
          <span className="fiqtor-loader__layer fiqtor-loader__hard" aria-hidden="true"><LoaderWordText /></span>
        </div>
      </div>
      <div className="pt-bar">
        <i ref={barRef} />
      </div>
    </div>
  );
}
