DROP POLICY IF EXISTS "authenticated reads lessons" ON public.lessons;
CREATE POLICY "enrolled students read lessons" ON public.lessons
FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR EXISTS (
    SELECT 1 FROM public.modules m
    JOIN public.enrollments e ON e.course_id = m.course_id
    WHERE m.id = lessons.module_id
      AND e.user_id = auth.uid()
      AND (e.access_until IS NULL OR e.access_until >= current_date)
  )
);