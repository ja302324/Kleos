-- The tables and access rules as first set up in the Supabase dashboard.

create table public.users (
  userid uuid primary key references auth.users (id),
  name varchar(50) not null,
  email varchar(50) not null,
  date_of_birth date,
  created_at timestamp default now()
);

create table public.projects (
  projectid uuid primary key,
  user_id uuid references public.users (userid),
  project_name varchar(50) not null,
  project_description varchar(250) not null,
  category varchar(50) not null,
  created_at timestamp default now()
);

create table public.design_briefs (
  brief_id uuid primary key,
  project_id uuid references public.projects (projectid),
  idea_description varchar(500) not null,
  ai_suggestion varchar(1000) not null,
  img_url text,
  unsplash_images jsonb,
  created_at timestamp default now()
);

alter table public.users enable row level security;
alter table public.projects enable row level security;
alter table public.design_briefs enable row level security;

create policy users_select_own on public.users for select using (userid = auth.uid());
create policy users_insert_own on public.users for insert with check (userid = auth.uid());
create policy users_update_own on public.users for update using (userid = auth.uid()) with check (userid = auth.uid());

create policy project_select_own on public.projects for select using (user_id = auth.uid());
create policy project_insert_own on public.projects for insert with check (user_id = auth.uid());
create policy project_update_own on public.projects for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy briefs_select_own on public.design_briefs for select
  using (project_id in (select projectid from public.projects where user_id = auth.uid()));
create policy briefs_insert_own on public.design_briefs for insert
  with check (project_id in (select projectid from public.projects where user_id = auth.uid()));
create policy briefs_update_own on public.design_briefs for update
  using (project_id in (select projectid from public.projects where user_id = auth.uid()))
  with check (project_id in (select projectid from public.projects where user_id = auth.uid()));
