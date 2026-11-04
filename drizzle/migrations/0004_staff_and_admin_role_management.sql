GRANT INSERT, DELETE ON public.user_roles TO authenticated;
CREATE POLICY "admin adds roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin removes roles" ON public.user_roles FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "staff reads profiles" ON public.profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'staff'));
CREATE POLICY "staff reads results" ON public.results FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'staff'));
CREATE POLICY "staff inserts results" ON public.results FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'staff'));