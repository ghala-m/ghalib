import { describe, expect, it, vi } from "vitest";
import type { Course } from "./queries";

// Keep the real eligibility rules but avoid initializing the browser's Cloud client.
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { registrationScenario } from "./registration-simulator";
import { bestCombination, simulateUnlocks } from "./plan";

const course = (id: string, patch: Partial<Course> = {}): Course =>
  ({ id, code: id, name: id, status: "future", prerequisites: [], category: "major",
    credits: 3, archived: false, box_name: null, box_required: null, alt_group: null,
    plan_level: null, ...patch }) as Course;

describe("next-term registration simulation", () => {
  it("opens prerequisites satisfied by current courses and includes them in registration", () => {
    const result = registrationScenario([
      course("JAVA", { status: "current" }),
      course("OOP", { prerequisites: ["JAVA"] }),
      course("FREE"),
    ]);
    expect(result.candidates.map((c) => c.id)).toEqual(["FREE", "OOP"]);
    expect([...result.initialSelection]).toEqual(["OOP"]);
    expect(result.newlyAvailable.map((c) => c.id)).toEqual(["OOP"]);
  });

  it("does not pretend next-term courses are already completed", () => {
    const result = registrationScenario([
      course("JAVA", { status: "current" }),
      course("OOP", { prerequisites: ["JAVA"] }),
      course("ADVANCED", { prerequisites: ["OOP"] }),
    ]);
    expect(result.candidates.map((c) => c.id)).toEqual(["OOP"]);
    expect(simulateUnlocks(result.projected, ["OOP"]).map((c) => c.id)).toEqual(["ADVANCED"]);
    expect(bestCombination(result.projected, result.candidates, 3).picked.map((c) => c.id)).toEqual(["OOP"]);
  });

  it("keeps real course statuses and grades unchanged", () => {
    const courses = [course("JAVA", { status: "current", final_grade: null })];
    const before = structuredClone(courses);
    const result = registrationScenario(courses);
    expect(result.projected[0]?.status).toBe("completed");
    expect(courses).toEqual(before);
    expect(courses[0]?.status).toBe("current");
    expect(courses[0]?.final_grade).toBeNull();
  });

  it("keeps courses locked when another future prerequisite is missing", () => {
    const result = registrationScenario([
      course("JAVA", { status: "current" }),
      course("MATH", { prerequisites: ["JAVA"] }),
      course("OOP", { prerequisites: ["JAVA", "MATH"] }),
    ]);
    expect(result.candidates.map((c) => c.id)).toEqual(["MATH"]);
  });

  it("counts current-term credits in the next-term credit gate", () => {
    const result = registrationScenario([
      course("PAST", { status: "completed", credits: 93 }),
      course("NOW", { status: "current", credits: 3 }),
      course("CAPSTONE", { name: "Capstone Design 1" }),
    ]);
    expect([...result.initialSelection]).toEqual(["CAPSTONE"]);
  });

  it("respects filled choice boxes and excludes archived courses", () => {
    const result = registrationScenario([
      course("NOW", { status: "current", box_name: "Electives", box_required: 1 }),
      course("OTHER", { box_name: "Electives", box_required: 1 }),
      course("ARCHIVED", { archived: true }),
    ]);
    expect(result.candidates).toEqual([]);
    expect(result.current.map((c) => c.id)).toEqual(["NOW"]);
  });
});