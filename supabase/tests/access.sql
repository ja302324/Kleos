-- Checks that people can only reach their own rows. Run against a throwaway database; it saves nothing.
begin;

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ada@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'bea@example.com');

-- Ada saves a profile, a project and a brief.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', true),
       set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
insert into public.users (userid, name, email) values (auth.uid(), 'Ada', 'ada@example.com');
insert into public.projects (projectid, user_id, project_name, project_description, category)
  values ('00000000-0000-0000-0000-0000000000a1', auth.uid(), 'Cafe', 'Warm', 'Brand');
insert into public.design_briefs (brief_id, project_id, idea_description, ai_suggestion)
  values ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000a1', 'Idea', 'Answer');
do $$
declare n int;
begin
  update public.projects set project_name = 'Coffee';
  get diagnostics n = row_count;
  assert n = 1, 'Ada should be able to change her project';
  assert (select count(*) from public.design_briefs) = 1, 'Ada should see her brief';
end $$;

-- Bea can't see, change or add to any of it.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', true),
       set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
do $$
declare n int;
begin
  assert (select count(*) from public.users) = 0, 'Bea can see Ada''s profile';
  assert (select count(*) from public.projects) = 0, 'Bea can see Ada''s project';
  assert (select count(*) from public.design_briefs) = 0, 'Bea can see Ada''s brief';
  update public.projects set project_name = 'Taken';
  get diagnostics n = row_count;
  assert n = 0, 'Bea can change Ada''s project';
  begin
    insert into public.design_briefs (brief_id, project_id, idea_description, ai_suggestion)
      values (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a1', 'x', 'x');
    raise exception 'Bea can add to Ada''s project';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.projects;
    raise exception 'Deleting should not be allowed';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Signed-out visitors can't reach the tables at all.
set local role anon;
do $$
declare t text;
begin
  foreach t in array array['users', 'projects', 'design_briefs'] loop
    begin
      execute format('select 1 from public.%I', t);
      raise exception 'Signed-out visitors can read %', t;
    exception when insufficient_privilege then null;
    end;
  end loop;
end $$;

rollback;
