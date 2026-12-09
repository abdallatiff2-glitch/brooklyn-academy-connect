ALTER TABLE public.students ADD COLUMN profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX students_profile_id_unique ON public.students(profile_id) WHERE profile_id IS NOT NULL;
COMMENT ON COLUMN public.students.profile_id IS 'Portal account linked to this student record; sign-in credentials are managed by administrators.';