import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const Input = z.object({
  base64: z.string().min(10).max(9_000_000).optional(),
  mediaType: z.string().min(3).optional(),
  text: z.string().min(20).max(300_000).optional(),
  courseHint: z.string().max(200).optional(),
  termStart: z.string().max(20).optional(),
});

const WeeksSchema = z.object({
  weeks: z
    .array(
      z.object({
        week_number: z.number(),
        start_date: z.string().nullable().catch(null),
        end_date: z.string().nullable().catch(null),
        title: z.string().nullable().catch(null),
        topic: z.string().nullable().catch(null),
        textbook: z.string().nullable().catch(null),
        outcomes: z.string().nullable().catch(null),
        tasks: z.string().nullable().catch(null),
        resources: z.array(z.object({ label: z.string(), url: z.string() })).catch([]),
      }),
    )
    .catch([]),
});

export type ExtractedWeeks = z.infer<typeof WeeksSchema>;

export const extractCourseWeeks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => Input.parse(data))
  .handler(async ({ data, context }) => {
    const { enforceRateLimit } = await import("./rate-limit.server");
    await enforceRateLimit(context.supabase, context.userId, {
      endpoint: "extractCourseWeeks",
      maxCalls: 15,
      windowMinutes: 60,
    });
    const { getAiModel, extractJson, aiError } = await import("./ai-gateway.server");
    const { generateText } = await import("ai");

    const prompt = [
      "You read a university course syllabus or weekly schedule and extract its WEEK-BY-WEEK calendar.",
      `Reply with ONLY JSON: {"weeks":[{"week_number":number,"start_date":"YYYY-MM-DD"|null,"end_date":"YYYY-MM-DD"|null,"title":string|null,"topic":string|null,"textbook":string|null,"outcomes":string|null,"tasks":string|null,"resources":[{"label":string,"url":string}]}]}`,
      "title = short label like 'Lab 3' or 'Lecture 2'; topic = the class topic/description; textbook = chapters; outcomes = CLO/SLO codes; tasks = assignments, quizzes, exams due that week with weights (e.g. 'Lab 3 (8%), Quiz #1 (5%)').",
      "resources = only full http(s) links stated in the document. Use null when not stated; never invent anything.",
      data.termStart ? `The term starts on ${data.termStart}; use it to resolve years.` : "",
      data.courseHint ? `Course: ${data.courseHint}` : "",
    ].join("\n");

    const content: Array<Record<string, unknown>> = [{ type: "text", text: prompt }];
    if (data.text) content.push({ type: "text", text: `DOCUMENT:\n${data.text.slice(0, 120_000)}` });
    else if (data.base64)
      content.push({
        type: "file",
        data: Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0)),
        mediaType: data.mediaType || "application/pdf",
      });
    else throw new Error("PARSE_FAILED");

    try {
      const result = await generateText({
        model: getAiModel(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        messages: [{ role: "user", content: content as any }],
      });
      return WeeksSchema.parse(extractJson(result.text));
    } catch (error) {
      throw aiError(error);
    }
  });
