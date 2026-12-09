ALTER TABLE public.profiles ADD COLUMN username TEXT;
CREATE UNIQUE INDEX profiles_username_unique ON public.profiles(lower(username)) WHERE username IS NOT NULL;
COMMENT ON COLUMN public.profiles.username IS 'School-issued sign-in username for student portal accounts.';