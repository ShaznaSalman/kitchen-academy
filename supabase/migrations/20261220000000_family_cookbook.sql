-- =====================================================================
-- Kitchen Academy — the family cookbook
--
--   family_groups    a family (or flat, or group of friends) and its invite code
--   family_members   who is in it, with the name the others see
--   family_recipes   its recipes: anyone in the family can add or change one,
--                    including the family's own version of a library recipe
--   family_history   the last 10 versions of each recipe, so a change can be undone
--
-- People in a family can read all of it and nobody else can. Every change goes
-- through the functions below, which check who is asking and write down who did it.
-- Photos, diaries and the rest of each journal are never shared.
-- Safe to run more than once.
-- =====================================================================

create table if not exists public.family_groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null constraint family_group_name check (length(btrim(name)) between 1 and 60 and name !~ '[[:cntrl:]<>]'),
  invite_code text not null unique,
  created_at  timestamptz not null default now()
);

create table if not exists public.family_members (
  group_id  uuid not null references public.family_groups (id) on delete cascade,
  user_id   uuid not null unique references auth.users (id) on delete cascade,   -- one family per account
  name      text not null constraint family_member_name check (length(btrim(name)) between 1 and 40 and name !~ '[[:cntrl:]<>]'),
  owner     boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create sequence if not exists public.family_rev;
create table if not exists public.family_recipes (
  group_id     uuid not null references public.family_groups (id) on delete cascade,
  recipe_id    text not null constraint family_recipe_id check (recipe_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  data         jsonb not null constraint family_recipe_data check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 200000),
  deleted      boolean not null default false,
  version      integer not null default 1,
  rev          bigint not null,
  created_by   uuid references auth.users (id) on delete set null,
  created_name text not null,
  created_at   timestamptz not null default now(),
  updated_by   uuid references auth.users (id) on delete set null,
  updated_name text not null,
  updated_at   timestamptz not null default now(),
  primary key (group_id, recipe_id)
);
create index if not exists family_recipes_rev_idx on public.family_recipes (group_id, rev);

create table if not exists public.family_history (
  group_id   uuid not null,
  recipe_id  text not null,
  version    integer not null,
  data       jsonb not null,
  saved_name text not null,
  saved_at   timestamptz not null,
  primary key (group_id, recipe_id, version),
  foreign key (group_id, recipe_id) references public.family_recipes (group_id, recipe_id) on delete cascade
);
comment on table public.family_recipes is 'A family''s shared recipes. recipe_id matches a library recipe when it is the family''s own version of it.';
comment on table public.family_history is 'Earlier versions of family recipes (the last 10 of each).';

-- ---------- who may read ----------------------------------------------------
create or replace function public.family_is_member(p_group uuid) returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.family_members where group_id = p_group and user_id = auth.uid()) $$;

alter table public.family_groups  enable row level security;
alter table public.family_members enable row level security;
alter table public.family_recipes enable row level security;
alter table public.family_history enable row level security;

drop policy if exists "families: members read" on public.family_groups;
create policy "families: members read" on public.family_groups  for select to authenticated using (public.family_is_member(id));
drop policy if exists "family members: members read" on public.family_members;
create policy "family members: members read" on public.family_members for select to authenticated using (public.family_is_member(group_id));
drop policy if exists "family recipes: members read" on public.family_recipes;
create policy "family recipes: members read" on public.family_recipes for select to authenticated using (public.family_is_member(group_id));
drop policy if exists "family history: members read" on public.family_history;
create policy "family history: members read" on public.family_history for select to authenticated using (public.family_is_member(group_id));

-- reading only: there is no direct way to write
revoke all on public.family_groups, public.family_members, public.family_recipes, public.family_history from public, anon, authenticated;
revoke all on sequence public.family_rev from public, anon, authenticated;
grant select on public.family_groups, public.family_members, public.family_recipes, public.family_history to authenticated;

-- ---------- helpers ---------------------------------------------------------
-- 10 characters without look-alikes (no 0/O, 1/I/L)
create or replace function public.family_make_code() returns text
language plpgsql volatile set search_path = '' as $$
declare a constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; h text; c text := ''; i int;
begin
  for i in 1..10 loop
    h := substr(gen_random_uuid()::text, 1, 8);
    c := c || substr(a, 1 + (('x' || h)::bit(32)::bigint % 31)::int, 1);
  end loop;
  return c;
end $$;

-- the last person to leave closes the family; if the one who runs it leaves, the longest-standing member takes over
create or replace function public.family_after_leave() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.family_members where group_id = old.group_id) then
    delete from public.family_groups where id = old.group_id;
  elsif not exists (select 1 from public.family_members where group_id = old.group_id and owner) then
    update public.family_members set owner = true where user_id =
      (select user_id from public.family_members where group_id = old.group_id order by joined_at, user_id limit 1);
  end if;
  return null;
end $$;
drop trigger if exists family_after_leave on public.family_members;
create trigger family_after_leave after delete on public.family_members for each row execute function public.family_after_leave();

-- the caller's family and name, with the family locked so changes happen one at a time
create or replace function public.family_me(out p_group uuid, out p_name text)
language plpgsql security definer set search_path = '' as $$
begin
  select m.group_id, m.name into p_group, p_name from public.family_members m where m.user_id = auth.uid();
  if p_group is null then raise exception 'You are not in a family cookbook' using errcode = '42501'; end if;
  perform 1 from public.family_groups where id = p_group for update;
end $$;

-- ---------- starting, joining, leaving ---------------------------------------
create or replace function public.family_create(p_name text, p_me text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if exists (select 1 from public.family_members where user_id = auth.uid()) then raise exception 'You are already in a family cookbook'; end if;
  insert into public.family_groups (name, invite_code) values (btrim(p_name), public.family_make_code()) returning id into v;
  insert into public.family_members (group_id, user_id, name, owner) values (v, auth.uid(), btrim(p_me), true);
  return v;
end $$;

create or replace function public.family_join(p_code text, p_me text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if exists (select 1 from public.family_members where user_id = auth.uid()) then raise exception 'You are already in a family cookbook'; end if;
  select id into v from public.family_groups where invite_code = upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) for update;
  if v is null then raise exception 'That invite code doesn''t match any family'; end if;
  if (select count(*) from public.family_members where group_id = v) >= 30 then raise exception 'That family cookbook is full (30 people)'; end if;
  insert into public.family_members (group_id, user_id, name) values (v, auth.uid(), btrim(p_me));
  return v;
end $$;

create or replace function public.family_leave() returns void
language sql security definer set search_path = '' as $$ delete from public.family_members where user_id = auth.uid() $$;

create or replace function public.family_new_code() returns text
language plpgsql security definer set search_path = '' as $$
declare v text;
begin
  update public.family_groups set invite_code = public.family_make_code()
    where id = (select group_id from public.family_members where user_id = auth.uid() and owner) returning invite_code into v;
  if v is null then raise exception 'Only the person who runs the family cookbook can do that' using errcode = '42501'; end if;
  return v;
end $$;

-- the old code stops working too, so someone removed can't walk straight back in
create or replace function public.family_remove_person(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.family_new_code();
  delete from public.family_members where user_id = p_user and user_id <> auth.uid()
    and group_id = (select group_id from public.family_members where user_id = auth.uid() and owner);
end $$;

-- ---------- recipes ----------------------------------------------------------
-- Add or change one. p_base is the version the person was looking at (null for a new one).
-- If someone else changed it since, nothing is saved and the answer says so: {saved:false, row:…}
create or replace function public.family_save(p_id text, p_data jsonb, p_base integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me record; r public.family_recipes;
begin
  select * into me from public.family_me();
  if coalesce(length(btrim(p_data->>'name')), 0) = 0 then raise exception 'A recipe needs a name'; end if;
  select * into r from public.family_recipes where group_id = me.p_group and recipe_id = p_id;
  if not found then
    if (select count(*) from public.family_recipes where group_id = me.p_group) >= 1000 then raise exception 'A family cookbook holds up to 1000 recipes' using errcode = '54000'; end if;
    insert into public.family_recipes (group_id, recipe_id, data, rev, created_by, created_name, updated_by, updated_name)
      values (me.p_group, p_id, p_data, nextval('public.family_rev'), auth.uid(), me.p_name, auth.uid(), me.p_name) returning * into r;
    return jsonb_build_object('saved', true, 'row', to_jsonb(r));
  end if;
  -- someone else's change came first; a removed recipe can always be added again
  if r.version is distinct from p_base and not (r.deleted and p_base is null) then return jsonb_build_object('saved', false, 'row', to_jsonb(r)); end if;
  insert into public.family_history (group_id, recipe_id, version, data, saved_name, saved_at) values (r.group_id, r.recipe_id, r.version, r.data, r.updated_name, r.updated_at);
  delete from public.family_history where group_id = r.group_id and recipe_id = r.recipe_id and version <= r.version - 10;
  update public.family_recipes set data = p_data, deleted = false, version = r.version + 1, rev = nextval('public.family_rev'),
      updated_by = auth.uid(), updated_name = me.p_name, updated_at = now()
    where group_id = r.group_id and recipe_id = r.recipe_id returning * into r;
  return jsonb_build_object('saved', true, 'row', to_jsonb(r));
end $$;

-- take one out of the cookbook (it is kept, marked as removed, so it can be put back)
create or replace function public.family_remove(p_id text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me record; r public.family_recipes;
begin
  select * into me from public.family_me();
  update public.family_recipes set deleted = true, version = version + 1, rev = nextval('public.family_rev'),
      updated_by = auth.uid(), updated_name = me.p_name, updated_at = now()
    where group_id = me.p_group and recipe_id = p_id and not deleted returning * into r;
  if not found then select * into r from public.family_recipes where group_id = me.p_group and recipe_id = p_id; end if;
  return jsonb_build_object('saved', true, 'row', to_jsonb(r));
end $$;

revoke all on function public.family_is_member(uuid), public.family_make_code(), public.family_after_leave(), public.family_me(), public.family_create(text, text),
  public.family_join(text, text), public.family_leave(), public.family_new_code(), public.family_remove_person(uuid),
  public.family_save(text, jsonb, integer), public.family_remove(text) from public, anon, authenticated;
grant execute on function public.family_is_member(uuid), public.family_create(text, text), public.family_join(text, text), public.family_leave(),
  public.family_new_code(), public.family_remove_person(uuid), public.family_save(text, jsonb, integer), public.family_remove(text) to authenticated;

-- live updates: tell the family's other open devices when a recipe changes
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'family_recipes') then
    alter publication supabase_realtime add table public.family_recipes;
  end if;
end $$;
