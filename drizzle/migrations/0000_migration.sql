create type public.app_role as enum ('admin','student');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, full_name text not null default '', email text, student_class text, created_at timestamptz not null default now());
grant select, update on public.profiles to authenticated; grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "view own or admin" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "update own or admin" on public.profiles for update to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, student_class) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email, new.raw_user_meta_data->>'student_class');
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.results (id uuid primary key default gen_random_uuid(), student_id uuid not null references public.profiles(id) on delete cascade, year int not null, term text not null, subject text not null, marks numeric not null check (marks >= 0 and marks <= 100), grade text, remarks text, created_at timestamptz not null default now());
grant select, insert, update, delete on public.results to authenticated; grant all on public.results to service_role;
alter table public.results enable row level security;
create policy "student reads own" on public.results for select to authenticated using (student_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admin insert" on public.results for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin update" on public.results for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.results for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.applications (id uuid primary key default gen_random_uuid(), child_name text not null check (length(child_name) between 2 and 120), date_of_birth date, class_applying text not null check (length(class_applying) <= 60), parent_name text not null check (length(parent_name) between 2 and 120), phone text not null check (length(phone) between 7 and 20), email text check (length(email) <= 255), previous_school text check (length(previous_school) <= 160), notes text check (length(notes) <= 1000), status text not null default 'new', created_at timestamptz not null default now());
grant insert on public.applications to anon, authenticated; grant select, update on public.applications to authenticated; grant all on public.applications to service_role;
alter table public.applications enable row level security;
create policy "anyone can apply" on public.applications for insert to anon, authenticated with check (status = 'new');
create policy "admin reads" on public.applications for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin updates" on public.applications for update to authenticated using (public.has_role(auth.uid(),'admin'));