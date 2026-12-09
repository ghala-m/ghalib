export type WeekResource = { label: string; url: string };

export type WeekRange = { week_number: number; start_date: string; end_date: string };

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Builds consecutive 5-day teaching weeks (e.g. Sun–Thu) starting from the term's first day. */
export function generateWeekRanges(startDate: string, count: number): WeekRange[] {
  const start = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || count < 1) return [];
  const out: WeekRange[] = [];
  for (let i = 0; i < Math.min(count, 30); i++) {
    const s = new Date(start.getTime() + i * 7 * 86_400_000);
    const e = new Date(s.getTime() + 4 * 86_400_000);
    out.push({ week_number: i + 1, start_date: iso(s), end_date: iso(e) });
  }
  return out;
}

/** Index of the week containing `today`, counting the weekend after a week as part of it. */
export function currentWeekIndex(
  weeks: { start_date: string | null; end_date: string | null }[],
  today: string,
): number {
  return weeks.findIndex((w) => {
    if (!w.start_date) return false;
    const s = w.start_date;
    const end = w.end_date ?? w.start_date;
    const graceEnd = iso(new Date(new Date(`${end}T00:00:00Z`).getTime() + 2 * 86_400_000));
    return today >= s && today <= graceEnd;
  });
}

/** Only http(s) links are kept so stored resources can never run script URLs. */
export function safeResources(raw: unknown): WeekResource[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    if (!r || typeof r !== "object") return [];
    const o = r as Record<string, unknown>;
    const url = typeof o["url"] === "string" ? o["url"].trim() : "";
    const label = typeof o["label"] === "string" ? o["label"].trim() : "";
    if (!/^https?:\/\//i.test(url)) return [];
    return [{ label: label || url, url }];
  });
}
