create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute procedure public.handle_new_user();

create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  file_name text not null,
  object_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  extracted_text text,
  parse_status text not null default 'pending' check (parse_status in ('pending','ready','failed')),
  is_current boolean not null default true,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create index resumes_user_current_idx on public.resumes (user_id, is_current, created_at desc);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  company text not null,
  description text,
  source_url text,
  location text,
  status text not null default 'saved' check (status in ('saved','preparing','applied','interviewing','offer','rejected','withdrawn')),
  date_added timestamptz not null default now(),
  applied_at timestamptz,
  follow_up_at date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);
create index applications_user_updated_idx on public.applications (user_id, updated_at desc);

create table public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  requirements jsonb not null default '[]'::jsonb,
  evidence_matches jsonb not null default '[]'::jsonb,
  gaps jsonb not null default '[]'::jsonb,
  suggestions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.analyses add constraint analyses_application_owner_fk
  foreign key (application_id, user_id) references public.applications(id, user_id) on delete cascade;
alter table public.analyses add constraint analyses_resume_owner_fk
  foreign key (resume_id, user_id) references public.resumes(id, user_id) on delete set null (resume_id);
create index analyses_user_application_idx on public.analyses (user_id, application_id, created_at desc);

create table public.cover_letters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  body text not null default '',
  supporting_evidence jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, application_id)
);
alter table public.cover_letters add constraint cover_letters_application_owner_fk
  foreign key (application_id, user_id) references public.applications(id, user_id) on delete cascade;

create table public.application_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  event_type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.application_activity add constraint activity_application_owner_fk
  foreign key (application_id, user_id) references public.applications(id, user_id) on delete cascade;
create index application_activity_user_application_idx on public.application_activity (user_id, application_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger applications_set_updated_at before update on public.applications for each row execute procedure public.set_updated_at();
create trigger cover_letters_set_updated_at before update on public.cover_letters for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.applications enable row level security;
alter table public.analyses enable row level security;
alter table public.cover_letters enable row level security;
alter table public.application_activity enable row level security;

create policy "Users can read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users can update their own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users manage their own resumes" on public.resumes for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own applications" on public.applications for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own analyses" on public.analyses for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own cover letters" on public.cover_letters for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own application activity" on public.application_activity for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 10485760, array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

create policy "Users can upload CVs to their folder" on storage.objects for insert to authenticated
with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users can read their CVs" on storage.objects for select to authenticated
using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Users can delete their CVs" on storage.objects for delete to authenticated
using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
