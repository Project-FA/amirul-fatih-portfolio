"use client";

import { useEffect, useState } from "react";
export { useLanguage, useTheme, useUI, useCatalog, useCurrency } from "./providers";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    let mq: MediaQueryList;
    try {
      mq = window.matchMedia(query);
    } catch {
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMatches(mq.matches);
    const on = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

export function useLiveTime(tz: string, label: string): string {
  const [text, setText] = useState("");
  useEffect(() => {
    const compute = () =>
      new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: tz,
      })
        .format(new Date())
        .replace(".", ":") +
      " " +
      label;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(compute());
    const t = setInterval(() => setText(compute()), 15000);
    return () => clearInterval(t);
  }, [tz, label]);
  return text || label;
}
