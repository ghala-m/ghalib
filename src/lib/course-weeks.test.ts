import { describe, expect, it } from "vitest";
import { currentWeekIndex, generateWeekRanges, safeResources } from "./course-weeks";

describe("course weeks", () => {
  it("builds weeks of five days each, a week apart", () => {
    const w = generateWeekRanges("2026-09-20", 3);
    expect(w).toEqual([
      { week_number: 1, start_date: "2026-09-20", end_date: "2026-09-24" },
      { week_number: 2, start_date: "2026-09-27", end_date: "2026-10-01" },
      { week_number: 3, start_date: "2026-10-04", end_date: "2026-10-08" },
    ]);
  });
  it("finds this week, including its weekend", () => {
    const w = generateWeekRanges("2026-09-20", 3);
    expect(currentWeekIndex(w, "2026-09-28")).toBe(1);
    expect(currentWeekIndex(w, "2026-10-03")).toBe(1);
    expect(currentWeekIndex(w, "2026-12-01")).toBe(-1);
  });
  it("drops non-web links", () => {
    expect(
      safeResources([
        { label: "Video", url: "https://youtu.be/x" },
        { label: "bad", url: "javascript:alert(1)" },
      ]),
    ).toEqual([{ label: "Video", url: "https://youtu.be/x" }]);
  });
});
