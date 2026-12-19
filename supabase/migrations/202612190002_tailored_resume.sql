alter table public.analyses add column if not exists tailored_resume text;
alter table public.analyses add column if not exists summary text;

comment on column public.analyses.tailored_resume is
  'Editable, per-application resume draft generated from the selected source resume.';
