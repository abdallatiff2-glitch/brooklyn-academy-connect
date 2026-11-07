CREATE TABLE public.fee_accounts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), student_id uuid REFERENCES public.profiles(id), student_name text NOT NULL, student_class text NOT NULL, year integer NOT NULL, term text NOT NULL, amount_due numeric(14,0) NOT NULL CHECK (amount_due >= 0), notes text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(student_name, student_class, year, term)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_accounts TO authenticated;
GRANT ALL ON public.fee_accounts TO service_role;
ALTER TABLE public.fee_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin manages fees" ON public.fee_accounts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.fee_payments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), fee_account_id uuid NOT NULL REFERENCES public.fee_accounts(id), amount numeric(14,0) NOT NULL CHECK (amount > 0), paid_on date NOT NULL DEFAULT CURRENT_DATE, method text NOT NULL DEFAULT 'Cash', reference text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fee_payments TO authenticated;
GRANT ALL ON public.fee_payments TO service_role;
ALTER TABLE public.fee_payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin manages payments" ON public.fee_payments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX fee_payments_account_idx ON public.fee_payments(fee_account_id);
CREATE TABLE public.school_expenses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), description text NOT NULL, category text NOT NULL, amount numeric(14,0) NOT NULL CHECK (amount > 0), spent_on date NOT NULL DEFAULT CURRENT_DATE, payee text NOT NULL DEFAULT '', reference text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.school_expenses TO authenticated;
GRANT ALL ON public.school_expenses TO service_role;
ALTER TABLE public.school_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin manages expenses" ON public.school_expenses FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TABLE public.main_administrators (user_id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.main_administrators TO authenticated;
GRANT ALL ON public.main_administrators TO service_role;
ALTER TABLE public.main_administrators ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin views main administrator" ON public.main_administrators FOR SELECT TO authenticated USING(public.has_role(auth.uid(), 'admin'));
INSERT INTO public.main_administrators(user_id) SELECT user_id FROM public.user_roles WHERE user_id='b48439fc-a19a-4f1f-8343-d303c3064bca' AND role='admin' ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.is_main_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.main_administrators WHERE user_id=auth.uid()) AND public.has_role(auth.uid(), 'admin'); $$;
REVOKE ALL ON FUNCTION public.is_main_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_main_admin() TO authenticated;
CREATE OR REPLACE FUNCTION public.guard_admin_roles() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF TG_OP='INSERT' AND NEW.role='admin' AND NOT public.is_main_admin() THEN RAISE EXCEPTION 'Only the main administrator can add administrators'; END IF;
 IF TG_OP='UPDATE' THEN
  IF (NEW.role='admin' OR OLD.role='admin') AND NOT public.is_main_admin() THEN RAISE EXCEPTION 'Only the main administrator can change administrators'; END IF;
  IF EXISTS(SELECT 1 FROM public.main_administrators WHERE user_id=OLD.user_id) THEN RAISE EXCEPTION 'Main administrator access cannot be changed'; END IF;
 END IF;
 IF TG_OP='DELETE' THEN
  IF EXISTS(SELECT 1 FROM public.main_administrators WHERE user_id=OLD.user_id) THEN RAISE EXCEPTION 'Main administrator access cannot be removed'; END IF;
  IF OLD.role='admin' AND NOT public.is_main_admin() THEN RAISE EXCEPTION 'Only the main administrator can change administrators'; END IF;
  RETURN OLD;
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER protect_administrator_roles BEFORE INSERT OR UPDATE OR DELETE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.guard_admin_roles();
CREATE OR REPLACE FUNCTION public.set_account_role(target_user uuid, new_role public.app_role) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Administrator access required'; END IF;
 IF target_user=auth.uid() OR EXISTS(SELECT 1 FROM public.main_administrators WHERE user_id=target_user) THEN RAISE EXCEPTION 'This account access cannot be changed'; END IF;
 IF (new_role='admin' OR public.has_role(target_user, 'admin')) AND NOT public.is_main_admin() THEN RAISE EXCEPTION 'Only the main administrator can change administrators'; END IF;
 DELETE FROM public.user_roles WHERE user_id=target_user;
 INSERT INTO public.user_roles(user_id, role) VALUES(target_user, new_role);
END; $$;
REVOKE ALL ON FUNCTION public.set_account_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_account_role(uuid, public.app_role) TO authenticated;
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.profiles(id,full_name,email,student_class) VALUES(new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email, new.raw_user_meta_data->>'student_class');
 INSERT INTO public.user_roles(user_id,role) VALUES(new.id,'student');
 RETURN new;
END; $$;