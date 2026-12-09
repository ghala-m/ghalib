CREATE TABLE public.course_weeks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  week_number integer NOT NULL,
  start_date date,
  end_date date,
  title text,
  topic text,
  textbook text,
  outcomes text,
  tasks text,
  resources jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes text,
  completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX course_weeks_course_idx ON public.course_weeks (course_id, week_number);
CREATE INDEX course_weeks_user_idx ON public.course_weeks (user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_weeks TO authenticated;
GRANT ALL ON public.course_weeks TO service_role;
ALTER TABLE public.course_weeks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own weeks select" ON public.course_weeks FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own weeks insert" ON public.course_weeks FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_id AND c.user_id = auth.uid()));
CREATE POLICY "own weeks update" ON public.course_weeks FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "own weeks delete" ON public.course_weeks FOR DELETE TO authenticated USING (user_id = auth.uid());