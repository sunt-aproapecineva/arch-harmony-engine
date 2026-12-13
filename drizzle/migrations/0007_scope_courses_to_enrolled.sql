DROP POLICY IF EXISTS "authenticated read courses" ON public.courses;
CREATE POLICY "enrolled students read courses" ON public.courses FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.enrollments e WHERE e.course_id = courses.id AND e.user_id = auth.uid() AND (e.access_until IS NULL OR e.access_until >= current_date)));