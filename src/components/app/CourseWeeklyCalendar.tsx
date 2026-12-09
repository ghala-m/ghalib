import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BookOpen,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  FileUp,
  Link2,
  Pencil,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ACCEPTED_DOCS, isAcceptedDoc, prepareDocument } from "@/lib/files";
import { extractCourseWeeks } from "@/lib/course-weeks.functions";
import {
  currentWeekIndex,
  generateWeekRanges,
  safeResources,
  type WeekResource,
} from "@/lib/course-weeks";
import { withAiDetail } from "@/lib/ai-error-detail";

type Week = {
  id: string;
  week_number: number;
  start_date: string | null;
  end_date: string | null;
  title: string | null;
  topic: string | null;
  textbook: string | null;
  outcomes: string | null;
  tasks: string | null;
  resources: WeekResource[];
  notes: string | null;
  completed: boolean;
};

type Item = { id: string; title: string; type: string; due_date: string | null; completed: boolean };

const L = {
  ar: {
    title: "الكلندر الأسبوعي التفاعلي",
    hint: "خطة المادة أسبوعًا بأسبوع: الموضوع، الفصول، المهام، وروابط التمارين والفيديو.",
    thisWeek: "هذا الأسبوع",
    week: "الأسبوع",
    generate: "إنشاء الأسابيع من الفصل",
    fromFile: "تعبئة من ملف المادة",
    add: "إضافة أسبوع",
    empty: "ما في أسابيع بعد. أنشئها من تواريخ الفصل أو ارفع ملف السلبس/الكلندر وغالب يعبيها لك.",
    noTerm: "حدد تاريخ بداية الفصل الحالي أولًا من صفحة الكلندر الفصلي.",
    topic: "الموضوع والوصف",
    textbook: "الكتاب",
    outcomes: "مخرجات التعلم",
    tasks: "المهام والتقييمات",
    resources: "روابط التمارين والفيديو",
    notes: "ملاحظاتي",
    due: "مستحق هذا الأسبوع",
    edit: "تعديل الأسبوع",
    save: "حفظ",
    del: "حذف",
    label: "الاسم",
    url: "الرابط",
    addLink: "إضافة رابط",
    shortTitle: "عنوان قصير (مثل Lab 3)",
    from: "من",
    to: "إلى",
    done: "خلصته",
    progress: "أسابيع منجزة",
    reading: "جاري قراءة الملف…",
    saved: "تم الحفظ",
    failed: "تعذر الحفظ",
    replace: "سيتم استبدال الأسابيع الحالية. متابعة؟",
    imported: "تمت تعبئة الأسابيع",
    nothing: "ما لقينا جدول أسبوعي في الملف",
    all: "الكل",
    upcoming: "القادمة",
  },
  en: {
    title: "Interactive weekly calendar",
    hint: "The course week by week: topic, chapters, tasks, and practice and video links.",
    thisWeek: "This week",
    week: "Week",
    generate: "Create weeks from term",
    fromFile: "Fill from course file",
    add: "Add week",
    empty: "No weeks yet. Create them from your term dates, or upload the syllabus/calendar and Ghalib fills them in.",
    noTerm: "Set the current term's start date first on the term calendar page.",
    topic: "Topic & description",
    textbook: "Textbook",
    outcomes: "Learning outcomes",
    tasks: "Tasks & assessments",
    resources: "Practice & video links",
    notes: "My notes",
    due: "Due this week",
    edit: "Edit week",
    save: "Save",
    del: "Delete",
    label: "Label",
    url: "Link",
    addLink: "Add link",
    shortTitle: "Short title (e.g. Lab 3)",
    from: "From",
    to: "To",
    done: "Done",
    progress: "weeks done",
    reading: "Reading the file…",
    saved: "Saved",
    failed: "Couldn't save",
    replace: "This replaces the current weeks. Continue?",
    imported: "Weeks filled in",
    nothing: "No weekly schedule found in the file",
    all: "All",
    upcoming: "Upcoming",
  },
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export function CourseWeeklyCalendar({
  courseId,
  userId,
  courseName,
  items,
}: {
  courseId: string;
  userId: string;
  courseName: string;
  items: Item[];
}) {
  const { lang } = useI18n();
  const s = L[lang === "ar" ? "ar" : "en"];
  const qc = useQueryClient();
  const key = ["course-weeks", courseId];
  const fileRef = useRef<HTMLInputElement>(null);
  const extract = useServerFn(extractCourseWeeks);
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState<Week | null>(null);
  const [filter, setFilter] = useState<"all" | "upcoming">("all");

  const { data: weeks = [] } = useQuery({
    queryKey: key,
    queryFn: async (): Promise<Week[]> => {
      const { data, error } = await supabase
        .from("course_weeks")
        .select("*")
        .eq("course_id", courseId)
        .order("week_number");
      if (error) throw error;
      return (data ?? []).map((w) => ({ ...w, resources: safeResources(w.resources) }));
    },
  });

  const { data: term } = useQuery({
    queryKey: ["active-term-dates"],
    queryFn: async () => {
      const { data } = await supabase
        .from("terms")
        .select("start_date, weeks_count")
        .eq("is_active", true)
        .maybeSingle();
      return data;
    },
  });

  const today = todayIso();
  const current = currentWeekIndex(weeks, today);
  const doneCount = weeks.filter((w) => w.completed).length;
  const visible = useMemo(
    () =>
      filter === "all"
        ? weeks
        : weeks.filter((w, i) => i >= current || (current === -1 && (w.end_date ?? "") >= today)),
    [weeks, filter, current, today],
  );

  const refresh = () => qc.invalidateQueries({ queryKey: key });

  const replaceWeeks = useMutation({
    mutationFn: async (rows: Array<Partial<Week> & { week_number: number }>) => {
      const { error: delErr } = await supabase.from("course_weeks").delete().eq("course_id", courseId);
      if (delErr) throw delErr;
      if (rows.length === 0) return;
      const { error } = await supabase.from("course_weeks").insert(
        rows.map((r) => ({
          user_id: userId,
          course_id: courseId,
          week_number: r.week_number,
          start_date: r.start_date ?? null,
          end_date: r.end_date ?? null,
          title: r.title ?? null,
          topic: r.topic ?? null,
          textbook: r.textbook ?? null,
          outcomes: r.outcomes ?? null,
          tasks: r.tasks ?? null,
          resources: safeResources(r.resources ?? []),
        })),
      );
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      toast.success(s.saved);
    },
    onError: () => toast.error(s.failed),
  });

  const importFile = useMutation({
    mutationFn: async (file: File) => {
      if (!isAcceptedDoc(file)) throw new Error("INVALID_FILE");
      const doc = await prepareDocument(file);
      const base = { courseHint: courseName, ...(term?.start_date ? { termStart: term.start_date } : {}) };
      const payload =
        doc.kind === "pdf"
          ? { ...base, base64: doc.base64, mediaType: doc.mediaType }
          : { ...base, text: doc.text };
      return extract({ data: payload });
    },
    onSuccess: (res) => {
      if (res.weeks.length === 0) {
        toast.error(s.nothing);
        return;
      }
      replaceWeeks.mutate(res.weeks);
      toast.success(s.imported);
    },
    onError: (e: Error) => toast.error(withAiDetail(s.failed, e)),
  });

  const update = useMutation({
    mutationFn: async (w: Week) => {
      const { id, ...rest } = w;
      const { error } = await supabase
        .from("course_weeks")
        .update({ ...rest, resources: safeResources(rest.resources) })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error(s.failed),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("course_weeks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error(s.failed),
  });

  const addWeek = useMutation({
    mutationFn: async () => {
      const last = weeks[weeks.length - 1];
      const next = last?.start_date
        ? generateWeekRanges(last.start_date, 2)[1]
        : undefined;
      const { error } = await supabase.from("course_weeks").insert({
        user_id: userId,
        course_id: courseId,
        week_number: (last?.week_number ?? 0) + 1,
        start_date: next?.start_date ?? null,
        end_date: next?.end_date ?? null,
      });
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: () => toast.error(s.failed),
  });

  const confirmReplace = () => weeks.length === 0 || window.confirm(s.replace);

  const fmt = (d: string | null) =>
    d
      ? new Date(`${d}T00:00:00`).toLocaleDateString(lang === "ar" ? "ar" : "en-GB", {
          day: "numeric",
          month: "short",
        })
      : "";

  const busy = importFile.isPending || replaceWeeks.isPending;

  return (
    <section className="panel mt-6 overflow-hidden" data-testid="weekly-calendar">
      <div className="border-b border-border bg-linear-to-br from-primary/10 via-transparent to-accent/10 p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 font-semibold">
              <CalendarRange className="h-5 w-5 shrink-0 text-primary" />
              <span className="truncate">{s.title}</span>
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">{s.hint}</p>
          </div>
          {weeks.length > 0 && (
            <div className="shrink-0 rounded-full bg-background/70 px-3 py-1 text-xs tabular-nums">
              {doneCount}/{weeks.length} {s.progress}
            </div>
          )}
        </div>
        {weeks.length > 0 && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${(doneCount / weeks.length) * 100}%` }}
            />
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => {
              if (!term?.start_date) {
                toast.error(s.noTerm);
                return;
              }
              if (!confirmReplace()) return;
              replaceWeeks.mutate(generateWeekRanges(term.start_date, term.weeks_count ?? 16));
            }}
          >
            <Sparkles className="me-1 h-4 w-4" />
            {s.generate}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => confirmReplace() && fileRef.current?.click()}
          >
            <FileUp className="me-1 h-4 w-4" />
            {importFile.isPending ? s.reading : s.fromFile}
          </Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => addWeek.mutate()}>
            <Plus className="me-1 h-4 w-4" />
            {s.add}
          </Button>
          {weeks.length > 0 && (
            <div className="ms-auto flex rounded-md border border-border p-0.5 text-xs">
              {(["all", "upcoming"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded px-2.5 py-1 ${filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                >
                  {s[f]}
                </button>
              ))}
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED_DOCS}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importFile.mutate(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {weeks.length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">{s.empty}</p>
      ) : (
        <ol className="divide-y divide-border">
          {visible.map((w) => {
            const idx = weeks.indexOf(w);
            const isNow = idx === current;
            const isPast = current !== -1 && idx < current;
            const expanded = open === w.id || (open === null && isNow);
            const due = items.filter(
              (i) =>
                i.due_date &&
                w.start_date &&
                i.due_date.slice(0, 10) >= w.start_date &&
                i.due_date.slice(0, 10) <= (w.end_date ?? w.start_date),
            );
            return (
              <li
                key={w.id}
                className={`${isNow ? "bg-primary/5 ring-1 ring-inset ring-primary/40" : ""} ${isPast && !expanded ? "opacity-60" : ""}`}
              >
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                  <Checkbox
                    checked={w.completed}
                    aria-label={s.done}
                    onCheckedChange={(v) => update.mutate({ ...w, completed: v === true })}
                  />
                  <button
                    type="button"
                    className="min-w-0 text-start"
                    onClick={() => setOpen(expanded ? "" : w.id)}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {s.week} {w.week_number}
                      </span>
                      {w.start_date && (
                        <span className="tabular-nums">
                          {fmt(w.start_date)} – {fmt(w.end_date)}
                        </span>
                      )}
                      {isNow && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          {s.thisWeek}
                        </span>
                      )}
                      {due.length > 0 && (
                        <span className="rounded-full bg-accent/30 px-2 py-0.5 text-[10px]">
                          {due.length} {s.due}
                        </span>
                      )}
                    </div>
                    <div className={`mt-0.5 truncate text-sm ${w.completed ? "line-through" : ""}`}>
                      {[w.title, w.topic].filter(Boolean).join(" · ") || "—"}
                    </div>
                  </button>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${expanded ? "rotate-180" : ""}`}
                  />
                </div>
                {expanded && (
                  <div className="grid gap-3 px-4 pb-4 sm:grid-cols-2">
                    {w.topic && <Field icon={<BookOpen className="h-3.5 w-3.5" />} label={s.topic} value={w.topic} />}
                    {w.textbook && <Field icon={<BookOpen className="h-3.5 w-3.5" />} label={s.textbook} value={w.textbook} />}
                    {w.outcomes && <Field icon={<Target className="h-3.5 w-3.5" />} label={s.outcomes} value={w.outcomes} />}
                    {w.tasks && <Field icon={<CheckCircle2 className="h-3.5 w-3.5" />} label={s.tasks} value={w.tasks} />}
                    {due.length > 0 && (
                      <div className="rounded-lg bg-muted/40 p-3 sm:col-span-2">
                        <div className="mb-1 text-[11px] font-semibold uppercase text-muted-foreground">{s.due}</div>
                        <ul className="space-y-1 text-sm">
                          {due.map((i) => (
                            <li key={i.id} className={i.completed ? "line-through opacity-60" : ""}>
                              {i.title} · {fmt(i.due_date)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {w.resources.length > 0 && (
                      <div className="flex flex-wrap gap-2 sm:col-span-2">
                        {w.resources.map((r, k) => (
                          <a
                            key={k}
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs text-primary hover:bg-primary/20"
                          >
                            <Link2 className="h-3 w-3" />
                            {r.label}
                          </a>
                        ))}
                      </div>
                    )}
                    {w.notes && <Field label={s.notes} value={w.notes} />}
                    <div className="flex gap-2 sm:col-span-2">
                      <Button size="sm" variant="outline" onClick={() => setEditing(w)}>
                        <Pencil className="me-1 h-3.5 w-3.5" />
                        {s.edit}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={() => remove.mutate(w.id)}
                      >
                        <Trash2 className="me-1 h-3.5 w-3.5" />
                        {s.del}
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {editing && (
        <WeekDialog
          week={editing}
          s={s}
          onClose={() => setEditing(null)}
          onSave={(w) => {
            update.mutate(w);
            setEditing(null);
          }}
        />
      )}
    </section>
  );
}

function Field({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/40 p-3">
      <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase text-muted-foreground">
        {icon}
        {label}
      </div>
      <p className="whitespace-pre-wrap text-sm">{value}</p>
    </div>
  );
}

function WeekDialog({
  week,
  s,
  onClose,
  onSave,
}: {
  week: Week;
  s: (typeof L)["en"];
  onClose: () => void;
  onSave: (w: Week) => void;
}) {
  const [w, setW] = useState<Week>(week);
  const set = <K extends keyof Week>(k: K, v: Week[K]) => setW((p) => ({ ...p, [k]: v }));
  const text = (k: "title" | "topic" | "textbook" | "outcomes" | "tasks" | "notes") => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => set(k, e.target.value || null);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {s.edit} · {s.week} {w.week_number}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs">
              {s.from}
              <Input type="date" value={w.start_date ?? ""} onChange={(e) => set("start_date", e.target.value || null)} />
            </label>
            <label className="text-xs">
              {s.to}
              <Input type="date" value={w.end_date ?? ""} onChange={(e) => set("end_date", e.target.value || null)} />
            </label>
          </div>
          <label className="text-xs">
            {s.shortTitle}
            <Input value={w.title ?? ""} onChange={text("title")} />
          </label>
          <label className="text-xs">
            {s.topic}
            <Textarea rows={2} value={w.topic ?? ""} onChange={text("topic")} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-xs">
              {s.textbook}
              <Input value={w.textbook ?? ""} onChange={text("textbook")} />
            </label>
            <label className="text-xs">
              {s.outcomes}
              <Input value={w.outcomes ?? ""} onChange={text("outcomes")} />
            </label>
          </div>
          <label className="text-xs">
            {s.tasks}
            <Textarea rows={2} value={w.tasks ?? ""} onChange={text("tasks")} />
          </label>
          <div className="text-xs">
            {s.resources}
            <div className="mt-1 space-y-2">
              {w.resources.map((r, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] gap-2">
                  <Input
                    placeholder={s.label}
                    value={r.label}
                    onChange={(e) =>
                      set("resources", w.resources.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))
                    }
                  />
                  <Input
                    placeholder="https://"
                    value={r.url}
                    onChange={(e) =>
                      set("resources", w.resources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))
                    }
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={s.del}
                    onClick={() => set("resources", w.resources.filter((_, j) => j !== i))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() => set("resources", [...w.resources, { label: "", url: "" }])}
              >
                <Plus className="me-1 h-3.5 w-3.5" />
                {s.addLink}
              </Button>
            </div>
          </div>
          <label className="text-xs">
            {s.notes}
            <Textarea rows={2} value={w.notes ?? ""} onChange={text("notes")} />
          </label>
        </div>
        <DialogFooter>
          <Button onClick={() => onSave(w)}>{s.save}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
