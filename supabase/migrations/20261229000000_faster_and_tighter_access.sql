-- Same access rules, but faster and only for signed-in people. No data changes.

create index if not exists projects_user_id_idx on public.projects (user_id);
create index if not exists design_briefs_project_id_idx on public.design_briefs (project_id);

-- (select auth.uid()) is worked out once per query instead of once per row.
alter policy users_select_own on public.users to authenticated using (userid = (select auth.uid()));
alter policy users_insert_own on public.users to authenticated with check (userid = (select auth.uid()));
alter policy users_update_own on public.users to authenticated
  using (userid = (select auth.uid())) with check (userid = (select auth.uid()));

alter policy project_select_own on public.projects to authenticated using (user_id = (select auth.uid()));
alter policy project_insert_own on public.projects to authenticated with check (user_id = (select auth.uid()));
alter policy project_update_own on public.projects to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

alter policy briefs_select_own on public.design_briefs to authenticated
  using (project_id in (select projectid from public.projects where user_id = (select auth.uid())));
alter policy briefs_insert_own on public.design_briefs to authenticated
  with check (project_id in (select projectid from public.projects where user_id = (select auth.uid())));
alter policy briefs_update_own on public.design_briefs to authenticated
  using (project_id in (select projectid from public.projects where user_id = (select auth.uid())))
  with check (project_id in (select projectid from public.projects where user_id = (select auth.uid())));

-- Signed-out visitors have no use for these tables; signed-in people only need the basics.
revoke all on public.users, public.projects, public.design_briefs from anon, authenticated;
grant select, insert, update on public.users, public.projects, public.design_briefs to authenticated;

-- Supabase adds this helper to hosted projects. It runs by itself; nobody needs to call it.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;
