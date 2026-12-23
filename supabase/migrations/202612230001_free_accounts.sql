-- Public lessons stay in GitHub Pages. Only authenticated, private learning
-- state is stored here. Every callable function runs with the caller's RLS.
-- Supabase's optional auto-RLS DDL helper runs as its administrative owner;
-- application roles do not need permission to invoke it.
do $$
begin
  if pg_catalog.to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end;
$$;

create table public.twc_catalog_questions (
  sheet_slug text not null check (length(sheet_slug) between 1 and 64),
  step_key text not null check (length(step_key) between 1 and 80),
  topic_key text not null check (length(topic_key) between 1 and 80),
  item_key text not null check (length(item_key) between 1 and 80),
  is_active boolean not null default true,
  primary key (sheet_slug, step_key, topic_key, item_key)
);

create table public.twc_question_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  sheet_slug text not null,
  step_key text not null,
  topic_key text not null,
  item_key text not null,
  completed boolean not null default false,
  notes text not null default '' check (char_length(notes) <= 10000),
  updated_at timestamptz not null default statement_timestamp(),
  primary key (user_id, sheet_slug, step_key, topic_key, item_key),
  foreign key (sheet_slug, step_key, topic_key, item_key)
    references public.twc_catalog_questions(sheet_slug, step_key, topic_key, item_key)
);
create index twc_question_states_catalog_idx on public.twc_question_states
  (sheet_slug, step_key, topic_key, item_key);

alter table public.twc_catalog_questions enable row level security;
alter table public.twc_question_states enable row level security;
grant usage on schema public to authenticated;
revoke all on public.twc_catalog_questions from public, anon, authenticated;
revoke all on public.twc_question_states from public, anon, authenticated;
grant select on public.twc_catalog_questions to authenticated;
grant select, insert, update on public.twc_question_states to authenticated;

create policy "Published question keys are readable after sign-in"
  on public.twc_catalog_questions for select to authenticated using (is_active);
create policy "Read own learning state"
  on public.twc_question_states for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Insert own published learning state"
  on public.twc_question_states for insert to authenticated
  with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.twc_catalog_questions q
      where q.sheet_slug = twc_question_states.sheet_slug
        and q.step_key = twc_question_states.step_key
        and q.topic_key = twc_question_states.topic_key
        and q.item_key = twc_question_states.item_key and q.is_active
    )
  );
create policy "Update own published learning state"
  on public.twc_question_states for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id and exists (
      select 1 from public.twc_catalog_questions q
      where q.sheet_slug = twc_question_states.sheet_slug
        and q.step_key = twc_question_states.step_key
        and q.topic_key = twc_question_states.topic_key
        and q.item_key = twc_question_states.item_key and q.is_active
    )
  );

create function public.twc_stamp_question_state() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := statement_timestamp();
  return new;
end;
$$;
revoke all on function public.twc_stamp_question_state() from public, anon, authenticated;
create trigger twc_question_state_timestamp before insert or update
  on public.twc_question_states for each row execute function public.twc_stamp_question_state();

create function public.twc_progress_snapshot(p_sheet_slug text) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare result jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode = 'PT401'; end if;
  if not exists (select 1 from public.twc_catalog_questions where sheet_slug = p_sheet_slug and is_active) then
    raise exception 'Published sheet not found' using errcode = 'PT404';
  end if;
  with questions as (
    select step_key, topic_key, item_key from public.twc_catalog_questions
    where sheet_slug = p_sheet_slug and is_active
  ), entries as (
    select s.step_key, s.topic_key, s.item_key, s.completed, length(s.notes) > 0 as has_notes
    from public.twc_question_states s join questions q
      using (step_key, topic_key, item_key)
    where s.user_id = auth.uid() and s.sheet_slug = p_sheet_slug
  )
  select jsonb_build_object(
    'sheet_slug', p_sheet_slug,
    'total', (select count(*) from questions),
    'completed', (select count(*) from entries where completed),
    'question_keys', (select coalesce(jsonb_agg(jsonb_build_array(step_key, topic_key, item_key)
      order by step_key, topic_key, item_key), '[]'::jsonb) from questions),
    'entries', (select coalesce(jsonb_agg(to_jsonb(e) order by step_key, topic_key, item_key), '[]'::jsonb) from entries e)
  ) into result;
  return result;
end;
$$;

create function public.twc_save_question(
  p_sheet_slug text, p_step_key text, p_topic_key text, p_item_key text,
  p_completed boolean default null, p_notes text default null
) returns jsonb language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode = 'PT401'; end if;
  if (p_completed is null and p_notes is null) or char_length(p_notes) > 10000 then
    raise exception 'Invalid learning state update' using errcode = 'PT422';
  end if;
  if not exists (select 1 from public.twc_catalog_questions where
      sheet_slug = p_sheet_slug and step_key = p_step_key and topic_key = p_topic_key
      and item_key = p_item_key and is_active) then
    raise exception 'Published question not found' using errcode = 'PT404';
  end if;
  insert into public.twc_question_states as previous
    (user_id, sheet_slug, step_key, topic_key, item_key, completed, notes)
  values (auth.uid(), p_sheet_slug, p_step_key, p_topic_key, p_item_key,
    coalesce(p_completed, false), coalesce(p_notes, ''))
  on conflict (user_id, sheet_slug, step_key, topic_key, item_key) do update set
    completed = coalesce(p_completed, previous.completed),
    notes = coalesce(p_notes, previous.notes);
  return public.twc_progress_snapshot(p_sheet_slug);
end;
$$;

create function public.twc_complete_topic(
  p_sheet_slug text, p_step_key text, p_topic_key text, p_completed boolean
) returns jsonb language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode = 'PT401'; end if;
  if p_completed is null then raise exception 'Completion is required' using errcode = 'PT422'; end if;
  if not exists (select 1 from public.twc_catalog_questions where
      sheet_slug = p_sheet_slug and step_key = p_step_key and topic_key = p_topic_key and is_active) then
    raise exception 'Published topic not found' using errcode = 'PT404';
  end if;
  insert into public.twc_question_states (user_id, sheet_slug, step_key, topic_key, item_key, completed)
  select auth.uid(), sheet_slug, step_key, topic_key, item_key, p_completed
  from public.twc_catalog_questions where sheet_slug = p_sheet_slug and
    step_key = p_step_key and topic_key = p_topic_key and is_active
  on conflict (user_id, sheet_slug, step_key, topic_key, item_key) do update set completed = p_completed;
  return public.twc_progress_snapshot(p_sheet_slug);
end;
$$;

create function public.twc_question_notes(
  p_sheet_slug text, p_step_key text, p_topic_key text, p_item_key text
) returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare saved_notes text;
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode = 'PT401'; end if;
  if not exists (select 1 from public.twc_catalog_questions where
      sheet_slug = p_sheet_slug and step_key = p_step_key and topic_key = p_topic_key
      and item_key = p_item_key and is_active) then
    raise exception 'Published question not found' using errcode = 'PT404';
  end if;
  select notes into saved_notes from public.twc_question_states where
    user_id = auth.uid() and sheet_slug = p_sheet_slug and step_key = p_step_key
    and topic_key = p_topic_key and item_key = p_item_key;
  return jsonb_build_object('notes', coalesce(saved_notes, ''));
end;
$$;

revoke all on function public.twc_progress_snapshot(text) from public, anon, authenticated;
revoke all on function public.twc_save_question(text, text, text, text, boolean, text) from public, anon, authenticated;
revoke all on function public.twc_complete_topic(text, text, text, boolean) from public, anon, authenticated;
revoke all on function public.twc_question_notes(text, text, text, text) from public, anon, authenticated;
grant execute on function public.twc_progress_snapshot(text) to authenticated;
grant execute on function public.twc_save_question(text, text, text, text, boolean, text) to authenticated;
grant execute on function public.twc_complete_topic(text, text, text, boolean) to authenticated;
grant execute on function public.twc_question_notes(text, text, text, text) to authenticated;
