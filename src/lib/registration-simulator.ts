import type { Course } from "@/lib/queries";
import { blockedByAlternative } from "@/lib/queries";
import { buildPrereqGraph } from "@/lib/plan";

/** A read-only next-term projection; never persist these assumed course statuses. */
export function registrationScenario(courses: Course[]) {
  const active = courses.filter((course) => !course.archived);
  const current = active.filter((course) => course.status === "current");
  const projected: Course[] = active.map((course) =>
    course.status === "current" ? { ...course, status: "completed" } : course,
  );
  const available = (list: Course[]) =>
    buildPrereqGraph(list).nodes
      .filter((node) => node.state === "available")
      .map((node) => node.course)
      .filter((course) => !blockedByAlternative(course, list));
  const availableToday = new Set(available(active).map((course) => course.id));
  const candidates = available(projected);
  const newlyAvailable = candidates.filter((course) => !availableToday.has(course.id));
  return {
    current,
    projected,
    candidates,
    newlyAvailable,
    initialSelection: new Set(newlyAvailable.map((course) => course.id)),
  };
}