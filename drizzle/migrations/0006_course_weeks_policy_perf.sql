DROP POLICY "own weeks select" ON public.course_weeks;
DROP POLICY "own weeks insert" ON public.course_weeks;
DROP POLICY "own weeks update" ON public.course_weeks;
DROP POLICY "own weeks delete" ON public.course_weeks;
CREATE POLICY "own weeks select" ON public.course_weeks FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "own weeks insert" ON public.course_weeks FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND course_id IN (SELECT c.id FROM public.courses c WHERE c.user_id = (select auth.uid())));
CREATE POLICY "own weeks update" ON public.course_weeks FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "own weeks delete" ON public.course_weeks FOR DELETE TO authenticated USING (user_id = (select auth.uid()));