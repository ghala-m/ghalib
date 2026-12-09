import { useState, type ReactNode } from "react";
import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, MapPin, Pencil, RotateCcw, User } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import {
  primaryNickname,
  courseQuery,
  coursesQuery,
  meetingsOf,
  studyMaterialsQuery,
} from "@/lib/queries";
import { CourseMaterialsSection } from "@/components/app/CourseMaterialsSection";
import { GradeDistribution } from "@/components/app/GradeDistribution";
import { summarizeGrades, neededAverage } from "@/lib/grades";
import { Input } from "@/components/ui/input";
import { pointsFor } from "@/lib/plan";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { Checkbox } from "@/components/ui/checkbox";
import { playTickChime } from "@/lib/sound";
import {
  CoursePageSettingsDialog,
  parseSectionOrder,
  type SectionKey,
} from "@/components/app/CoursePageSettingsDialog";
import { WeeklyPlanCard } from "@/components/app/WeeklyPlanCard";
import { CourseFormDialog } from "@/components/app/CourseFormDialog";
import { CalendarView } from "@/components/app/CalendarView";
import { ItemDialog } from "@/components/app/ItemDialog";
import { Button } from "@/components/ui/button";
import { CourseWeeklyCalendar } from "@/components/app/CourseWeeklyCalendar";

export const Route = createFileRoute("/_authenticated/courses/$courseId")({
  head: () => ({
    meta: [
      { title: "Course workspace — Ghalib" },
      {
        name: "description",
        content: "Checklist, timeline, grade weights and logistics for this course.",
      },
      { property: "og:title", content: "Course workspace — Ghalib" },
      {
        property: "og:description",
        content: "Checklist, timeline, grade weights and logistics for this course.",
      },
    ],
  }),
  component: CoursePage,
});

function CoursePage() {
  const { courseId } = useParams({ from: "/_authenticated/courses/$courseId" });
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data } = useQuery(courseQuery(courseId));
  const { data: allCourses = [] } = useQuery(coursesQuery());
  const { data: allMaterials = [] } = useQuery(studyMaterialsQuery());
  const [targetGrade, setTargetGrade] = useState("90");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const course = data?.course;
  const items = data?.items ?? [];
  const weights = data?.weights ?? [];

  const toggle = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const { error } = await supabase.from("course_items").update({ completed }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["course", courseId] });
      qc.invalidateQueries({ queryKey: ["upcoming"] });
    },
    onError: () => toast.error(t("saveFailed")),
  });

  // "Retake" is only offered for a completed course graded C- or below — anything above that
  // can't be retaken, per how grading works here.
  const gradePoints = course ? pointsFor(course.final_grade) : null;
  const cMinusPoints = pointsFor("C-") ?? 1.67;
  const eligibleForRetake =
    course?.status === "completed" && gradePoints !== null && gradePoints <= cMinusPoints;
  const alreadyRetaken = course
    ? allCourses.some((c) => c.previous_attempt_id === course.id)
    : false;

  const retake = useMutation({
    mutationFn: async () => {
      if (!course || !user) throw new Error("no course/user");
      const { data: inserted, error } = await supabase
        .from("courses")
        .insert({
          user_id: user.id,
          name: course.name,
          code: course.code,
          nickname: course.nickname,
          credits: course.credits,
          category: course.category,
          prerequisites: course.prerequisites,
          alt_group: course.alt_group,
          plan_level: course.plan_level,
          status: "future",
          is_retake: true,
          previous_attempt_id: course.id,
        })
        .select("id")
        .single();
      if (error) throw error;
      return inserted.id as string;
    },
    onSuccess: (newId) => {
      qc.invalidateQueries({ queryKey: ["courses"] });
      toast.success(t("retakeCreated"));
      navigate({ to: "/courses/$courseId", params: { courseId: newId } });
    },
    onError: () => toast.error(t("saveFailed")),
  });

  const setDefaultView = useMutation({
    mutationFn: async (v: string) => {
      if (!course) return;
      const { error } = await supabase
        .from("courses")
        .update({ calendar_default_view: v })
        .eq("id", course.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["course", courseId] }),
    onError: () => toast.error(t("saveFailed")),
  });

  if (!course) {
    return <div className="p-10 text-sm text-muted-foreground">{t("loading")}</div>;
  }

  const done = items.filter((i) => i.completed).length;
  const meetings = meetingsOf(course);
  const grade = summarizeGrades(items);
  const needed = neededAverage(grade, Number(targetGrade) || 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">
            {course.code || t("none")}
            {primaryNickname(course.nickname) ? ` · ${primaryNickname(course.nickname)}` : ""}
          </p>
          <h1 className="mt-1 text-3xl font-bold">{course.name}</h1>
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <User className="size-4" />
              {course.instructor || t("none")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {course.location || t("none")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" />
              {course.term || t("none")}
            </span>
            {course.final_grade ? (
              <span className="inline-flex items-center gap-1.5">
                {t("grade")}: <strong>{course.final_grade}</strong>
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {eligibleForRetake && !alreadyRetaken ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => retake.mutate()}
              disabled={retake.isPending}
            >
              <RotateCcw className="size-4" />
              {t("retakeCourse")}
            </Button>
          ) : null}
          <CoursePageSettingsDialog
            course={course}
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
          />
          <CourseFormDialog
            course={course}
            trigger={
              <Button variant="outline" size="sm">
                <Pencil className="size-4" />
                {t("edit")}
              </Button>
            }
          />
        </div>
      </header>

      {/* Each block below is keyed so `sectionOrder.map` can render them in the student's chosen
          order (set via CoursePageSettingsDialog) — "grades", "materials", "calendar",
          "checklist" are the only four reorderable; meetings, being small and rare, always stays
          pinned at the very end regardless of order. */}
      {items.length === 0 && weights.length === 0 ? (
        <section className="panel mb-6 flex flex-col items-center gap-3 p-8 text-center">
          <h2 className="text-lg font-semibold">{t("uploadSyllabusFirst")}</h2>
          <p className="text-sm text-muted-foreground">{t("uploadSyllabusFirstHint")}</p>
          <Button onClick={() => setSettingsOpen(true)}>{t("uploadSyllabusFirst")}</Button>
        </section>
      ) : (
        <WeeklyPlanCard
          courseId={course.id}
          courseName={course.name}
          items={items.map((i) => ({
            title: i.title,
            type: i.type,
            due_date: i.due_date,
            completed: i.completed,
            weight: i.weight,
          }))}
          gradeWeights={weights.map((w) => ({ category: w.category, percentage: w.percentage }))}
        />
      )}

      {user && (
        <CourseWeeklyCalendar
          courseId={course.id}
          userId={user.id}
          courseName={course.name}
          items={items.map((i) => ({ id: i.id, title: i.title, type: i.type, due_date: i.due_date, completed: i.completed }))}
        />
      )}

      {(() => {
        const sectionBlocks: Record<SectionKey, ReactNode> = {
          grades: <GradeDistribution key="grades" weights={weights} />,
          materials: (
            <CourseMaterialsSection
              key="materials"
              materials={allMaterials.filter((m) => m.course_id === course.id)}
            />
          ),
          calendar: (
            <section key="calendar" className="mt-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{t("courseCalendar")}</h2>
                  <p className="text-xs text-muted-foreground">{t("courseCalendarHint")}</p>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  {t("defaultView")}
                  <select
                    className="rounded-md border border-border bg-transparent px-1.5 py-1 text-xs"
                    value={course.calendar_default_view}
                    onChange={(e) => setDefaultView.mutate(e.target.value)}
                  >
                    <option value="day">{t("viewDay")}</option>
                    <option value="week">{t("viewWeek")}</option>
                    <option value="month">{t("viewMonth")}</option>
                  </select>
                </label>
              </div>
              <CalendarView
                key={course.calendar_default_view}
                courseId={courseId}
                defaultView={course.calendar_default_view as "day" | "week" | "month"}
              />
            </section>
          ),
          checklist: (
            <section key="checklist" className="panel mt-6 p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{t("checklist")}</h2>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {done}/{items.length} · {t("overallProgress")}
                  </span>
                  <ItemDialog
                    courseId={courseId}
                    trigger={
                      <Button size="sm" variant="outline">
                        {t("addItem")}
                      </Button>
                    }
                  />
                </div>
              </div>

              {grade.totalWeight > 0 && (
                <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4">
                  {grade.currentAverage !== null ? (
                    <>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium">{t("currentGrade")}</p>
                        <p className="text-2xl font-bold tabular-nums text-accent">
                          {grade.currentAverage.toFixed(1)}%
                        </p>
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-muted">
                        <div
                          className="h-1.5 rounded-full bg-accent"
                          style={{ width: `${Math.min(100, grade.coverage)}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {grade.coverage.toFixed(0)}% {t("gradeCoverage")} ·{" "}
                        {Number(grade.earnedPoints.toFixed(2))}/{Number(grade.gradedWeight.toFixed(2))}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">{t("noGradedYet")}</p>
                  )}

                  {grade.totalWeight - grade.gradedWeight > 0 &&
                  Math.abs(grade.totalWeight - 100) <= 0.5 ? (
                    <div className="mt-3 border-t border-border pt-3">
                      <div className="flex items-center justify-between gap-3">
                        <label className="flex items-center gap-2 text-sm text-muted-foreground">
                          {t("whatDoINeedFor")}
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={targetGrade}
                            onChange={(e) => setTargetGrade(e.target.value)}
                            className="h-8 w-16 text-center"
                          />
                          %
                        </label>
                        {needed !== null ? (
                          <p className="text-sm font-semibold">
                            {needed > 100 ? (
                              <span className="text-destructive">{t("targetOutOfReach")}</span>
                            ) : (
                              <>
                                {Math.max(0, needed).toFixed(1)}%{" "}
                                <span className="font-normal text-muted-foreground">
                                  {t("onRemainingWeight").replace(
                                    "{weight}",
                                    (grade.totalWeight - grade.gradedWeight).toFixed(0),
                                  )}
                                </span>
                              </>
                            )}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {items.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">{t("nothingUpcoming")}</p>
              ) : (
                <ul className="mt-4 divide-y divide-border">
                  {items.map((i) => (
                    <li key={i.id} className="flex items-center gap-3 py-3">
                      <Checkbox
                        checked={i.completed}
                        onCheckedChange={(v) => {
                          const completed = v === true;
                          if (completed) playTickChime();
                          toggle.mutate({ id: i.id, completed });
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm ${i.completed || (i.drop_lowest && grade.droppedIds.has(i.id) && i.score_percent !== null) ? "text-muted-foreground" : ""} ${i.completed ? "line-through" : ""}`}
                        >
                          {i.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {t(i.type)}
                          {i.weight ? ` · ${t("weight")}: ${i.weight}%` : ""}
                          {i.score_percent !== null
                            ? i.score_earned !== null && i.score_max !== null
                              ? ` · ${Number(i.score_earned)}/${Number(i.score_max)} (${Number(i.score_percent)}%)`
                              : ` · ${t("scoreLabel")}: ${i.score_percent}%`
                            : ""}
                          {i.drop_lowest && grade.droppedIds.has(i.id) && i.score_percent !== null
                            ? ` · ${t("droppedBadge")}`
                            : ""}
                        </p>
                      </div>
                      <ItemDialog
                        courseId={courseId}
                        item={i}
                        trigger={
                          <Button variant="ghost" size="sm" className="shrink-0 text-xs">
                            {t("edit")}
                          </Button>
                        }
                      />
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {i.due_date
                          ? new Date(i.due_date).toLocaleDateString(
                              lang === "ar" ? "ar" : "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                              },
                            )
                          : "—"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ),
        };
        const order = parseSectionOrder(course.section_order);
        if (items.length === 0 && weights.length === 0) return null;
        return order.map((key) => sectionBlocks[key]);
      })()}

      {meetings.length > 0 && (
        <section className="panel mt-6 p-6">
          <h2 className="font-semibold">{t("meetings")}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {meetings.map((m, idx) => (
              <li key={idx} className="flex justify-between rounded-md bg-muted/40 px-3 py-2">
                <span>{m.day}</span>
                <span className="text-muted-foreground">
                  {[m.start_time, m.end_time].filter(Boolean).join(" – ") || "—"}{" "}
                  {m.location ? `· ${m.location}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
