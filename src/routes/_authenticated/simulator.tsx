import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, FlaskConical, Sparkles, X } from "lucide-react";
import { bestCombination, simulateUnlocks, CATEGORY_META } from "@/lib/plan";
import { registrationScenario } from "@/lib/registration-simulator";
import { coursesQuery } from "@/lib/queries";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/simulator")({
  head: () => ({
    meta: [
      { title: "Next-term registration simulator — Ghalib" },
      { name: "description", content: "Plan next semester with current courses assumed passed, without changing your academic record." },
      { property: "og:title", content: "Next-term registration simulator — Ghalib" },
      { property: "og:description", content: "Explore next-term eligibility and newly unlocked courses in your registration plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SimulatorPage,
});

function SimulatorPage() {
  const { t, dir } = useI18n();
  const { data: courses = [] } = useQuery(coursesQuery());
  const [selection, setSelected] = useState<Set<string> | null>(null);
  const [maxCredits, setMaxCredits] = useState<string>("");
  // Remembers past "suggest" results (this session only) so repeated clicks favor a fresh
  // combination instead of repeating the same one.
  const [suggestionHistory, setSuggestionHistory] = useState<Set<string>[]>([]);

  const scenario = useMemo(() => registrationScenario(courses), [courses]);
  const { candidates, projected, current, newlyAvailable } = scenario;
  const selected = useMemo(() => {
    const ids = selection ?? scenario.initialSelection;
    return new Set(candidates.filter((course) => ids.has(course.id)).map((course) => course.id));
  }, [selection, scenario, candidates]);
  const newIds = useMemo(() => new Set(newlyAvailable.map((course) => course.id)), [newlyAvailable]);

  const unlocks = useMemo(() => simulateUnlocks(projected, [...selected]), [projected, selected]);

  // Per-candidate marginal unlock count, for the badge on each chip.
  const marginal = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of candidates) {
      const withC = simulateUnlocks(projected, [...selected, c.id]).length;
      map.set(c.id, withC - unlocks.length);
    }
    return map;
  }, [candidates, projected, selected, unlocks.length]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev ?? selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const suggest = () => {
    const limit = maxCredits.trim() === "" ? null : Math.max(0, Number(maxCredits) || 0);
    const { picked } = bestCombination(projected, candidates, limit, suggestionHistory);
    setSelected(new Set(picked.map((p) => p.id)));
    setSuggestionHistory((prev) => [...prev, new Set(picked.map((p) => p.id))].slice(-10));
  };

  const selectedCourses = candidates.filter((c) => selected.has(c.id));
  const totalCredits = selectedCourses.reduce((s, c) => s + (c.credits ?? 0), 0);

  return (
    <div dir={dir} className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6">
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold">
          <FlaskConical className="size-6 text-accent" />
          {t("simulator")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("simHint")}</p>
      </header>

      {current.length > 0 ? (
        <section className="mb-6 border-s-2 border-accent ps-4" aria-label={t("simAssumedPassed")}>
          <h2 className="text-sm font-semibold">{t("simAssumedPassed")}</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {current.map((course) => (
              <li key={course.id} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Check className="size-3.5 shrink-0 text-accent" />
                <span>{course.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Best combination suggester */}
      <div className="panel mb-6 p-4 sm:p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <Sparkles className="size-4 text-accent" />
          {t("simBestTitle")}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">{t("simBestHint")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            value={maxCredits}
            onChange={(e) => setMaxCredits(e.target.value)}
            placeholder={t("simNoLimit")}
            className="w-36"
            aria-label={t("simMaxCredits")}
          />
          <span className="text-xs text-muted-foreground">{t("simMaxCredits")}</span>
          <Button onClick={suggest} disabled={!candidates.length}>
            <Sparkles className="size-4" />
            {t("simSuggest")}
          </Button>
        </div>
      </div>

      {/* Candidate chips */}
      <div className="panel mb-6 p-4 sm:p-5">
        <h2 className="font-semibold">{t("simAvailableToPick")}</h2>
        {candidates.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("simNoAvailable")}</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {candidates.map((c) => {
              const active = selected.has(c.id);
              const gain = marginal.get(c.id) ?? 0;
              return (
                <li key={c.id}>
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => toggle(c.id)}
                    aria-pressed={active}
                    className={cn(
                      "h-auto flex-wrap justify-start gap-2 whitespace-normal rounded-full px-3 py-1.5 text-sm shadow-none",
                      active
                        ? "border-accent bg-accent/10 font-medium"
                        : "border-border hover:bg-muted/50",
                    )}
                  >
                    <i
                      className="size-2 rounded-full"
                      style={{
                        background: CATEGORY_META[c.category]?.color ?? "var(--muted-foreground)",
                      }}
                    />
                    <span className="max-w-48 truncate">{c.name}</span>
                    {newIds.has(c.id) ? (
                      <span className="text-xs text-accent">{t("simNewlyOpened")}</span>
                    ) : null}
                    {c.credits ? (
                      <span className="text-xs text-muted-foreground">{c.credits}</span>
                    ) : null}
                    {!active && gain > 0 ? (
                      <span className="rounded-full bg-accent/15 px-1.5 text-xs text-accent">
                        +{gain}
                      </span>
                    ) : null}
                    {active ? <Check className="size-3.5 text-accent" /> : null}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Selection summary + unlocks */}
      <div className="panel p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold">{t("simSelected")}</h2>
          {selectedCourses.length ? (
            <p className="text-xs text-muted-foreground">
              {selectedCourses.length} · {totalCredits} {t("simCredits")}
            </p>
          ) : null}
        </div>

        {selectedCourses.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("simNothingYet")}</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {selectedCourses.map((c) => (
              <li
                key={c.id}
                className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-sm"
              >
                <span className="max-w-40 truncate">{c.code || c.name}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => toggle(c.id)}
                  aria-label={c.name}
                  className="size-6 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 border-t border-border pt-4">
          <h3 className="text-sm font-semibold">
            {t("simUnlocks")}
            {unlocks.length ? (
              <span className="ms-2 rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent">
                {unlocks.length} {t("simUnlockCount")}
              </span>
            ) : null}
          </h3>
          {selectedCourses.length > 0 && unlocks.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">{t("simNoUnlocks")}</p>
          ) : null}
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {unlocks.map((c) => (
              <li key={c.id}>
                <Link
                  to="/courses/$courseId"
                  params={{ courseId: c.id }}
                  className="flex items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm transition-colors hover:bg-muted/50"
                >
                  <i
                    className="size-2.5 shrink-0 rounded-full"
                    style={{
                      background: CATEGORY_META[c.category]?.color ?? "var(--muted-foreground)",
                    }}
                  />
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{c.code || "—"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
