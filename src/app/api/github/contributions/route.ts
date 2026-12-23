import { site } from "@/lib/fiqtor/site";

export const dynamic = "force-dynamic";

type Day = { date: string; count: number; level: number };

function levelFor(count: number): number {
  return count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 7 ? 3 : 4;
}

async function fromJogruber(user: string): Promise<Day[] | null> {
  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v1/${encodeURIComponent(user)}?y=last`,
      {
        signal: AbortSignal.timeout(8000),
        headers: { Accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      contributions?: { date?: unknown; count?: unknown; level?: unknown }[];
    };
    const days = (data.contributions ?? [])
      .map((d) => {
        const date = typeof d.date === "string" ? d.date : "";
        const count = Number(d.count ?? 0);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(count)) return null;
        return {
          date,
          count,
          level: Number.isFinite(Number(d.level)) ? Number(d.level) : levelFor(count),
        };
      })
      .filter((d): d is Day => d !== null)
      .sort((a, b) => a.date.localeCompare(b.date));
    return days.length ? days : null;
  } catch {
    return null;
  }
}

async function fromGithubHtml(user: string): Promise<Day[] | null> {
  try {
    const res = await fetch(
      `https://github.com/users/${encodeURIComponent(user)}/contributions`,
      {
        signal: AbortSignal.timeout(8000),
        headers: {
          Accept: "text/html",
          "User-Agent": "Mozilla/5.0 (compatible; portfolio-heatmap/1.0)",
        },
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    const html = await res.text();

    const counts = new Map<string, number>();
    for (const m of html.matchAll(/<tool-tip\b[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      const text = m[2].trim();
      const hit = text.match(/^(\d+)\s+contribution/i);
      counts.set(m[1], hit ? Number(hit[1]) : 0);
    }

    const byDate = new Map<string, Day>();
    for (const m of html.matchAll(/<td\b[^>]*>/g)) {
      const tag = m[0];
      if (!tag.includes("ContributionCalendar-day")) continue;
      const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
      const id = tag.match(/id="([^"]+)"/)?.[1];
      if (!date || !id || byDate.has(date)) continue;
      const count = counts.get(id) ?? 0;
      const rawLevel = Number(tag.match(/data-level="(\d)"/)?.[1]);
      const level = Number.isFinite(rawLevel) ? rawLevel : levelFor(count);
      byDate.set(date, { date, count, level });
    }

    const days = Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
    return days.length ? days : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const user = site.github;
  const jogruber = await fromJogruber(user);
  if (jogruber) {
    return Response.json(
      { live: true, source: "jogruber", contributions: jogruber },
      { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } },
    );
  }
  const github = await fromGithubHtml(user);
  if (github) {
    return Response.json(
      { live: true, source: "github", contributions: github },
      { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } },
    );
  }
  return Response.json(
    { live: false, contributions: [] },
    { headers: { "Cache-Control": "no-store" } },
  );
}
