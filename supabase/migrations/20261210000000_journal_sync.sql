-- =====================================================================
-- Kitchen Academy — cloud journal
--
--   journals   one row per person: settings, progress, plan, diary, collections
--   recipes    one row per recipe a person wrote, edited or decorated
--              (deleted recipes stay as tombstones so other devices learn about them)
--   shares     read-only snapshots of a recipe, opened by a random link
--   photos     private storage bucket, one folder per person: photos/<user id>/<ref>
--
-- Security model: every table has row level security. A signed-in person can
-- only ever see and change rows whose user_id is their own id. The only thing
-- anyone without an account can do is open a share link (get_shared_recipe).
-- =====================================================================

-- ---------- tables ----------------------------------------------------

create table public.journals (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint journals_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint journals_data_size      check (pg_column_size(data) <= 1000000)
);

create table public.recipes (
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id                text not null,
  data              jsonb,
  deleted           boolean not null default false,
  client_updated_at timestamptz not null default now(),  -- when it was changed on the device (decides which edit wins)
  updated_at        timestamptz not null default now(),  -- when the server stored it (devices pull everything newer)
  primary key (user_id, id),
  constraint recipes_id_format  check (id ~ '^[A-Za-z0-9_-]{1,80}$'),
  constraint recipes_data_shape check (deleted or jsonb_typeof(data) = 'object'),
  constraint recipes_data_size  check (data is null or pg_column_size(data) <= 300000)
);
create index recipes_user_updated_idx on public.recipes (user_id, updated_at);

create table public.shares (
  slug       text primary key default substr(replace(gen_random_uuid()::text, '-', ''), 1, 20),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipe_id  text not null,
  snapshot   jsonb not null,
  created_at timestamptz not null default now(),
  constraint shares_recipe_id_format   check (recipe_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  constraint shares_snapshot_is_object check (jsonb_typeof(snapshot) = 'object'),
  constraint shares_snapshot_size      check (pg_column_size(snapshot) <= 200000)
);
create index shares_user_idx on public.shares (user_id, created_at desc);

-- ---------- server-side bookkeeping ----------------------------------

-- the server, not the device, decides updated_at; device clocks may not be
-- pushed more than five minutes into the future
create function public.stamp_row() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_table_name = 'recipes' then
    new.client_updated_at := least(new.client_updated_at, now() + interval '5 minutes');
    if new.deleted then new.data := null; end if;
  end if;
  return new;
end $$;

create trigger journals_stamp before insert or update on public.journals
  for each row execute function public.stamp_row();
create trigger recipes_stamp before insert or update on public.recipes
  for each row execute function public.stamp_row();

-- a generous cap per person, so one account cannot fill the database
create function public.enforce_quota() returns trigger
language plpgsql set search_path = '' as $$
declare n int;
begin
  if tg_table_name = 'recipes' then
    select count(*) into n from public.recipes where user_id = new.user_id;
    if n >= 5000 then raise exception 'recipe limit reached' using errcode = '54000'; end if;
  else
    select count(*) into n from public.shares where user_id = new.user_id;
    if n >= 500 then raise exception 'share link limit reached' using errcode = '54000'; end if;
  end if;
  return new;
end $$;

create trigger recipes_quota before insert on public.recipes
  for each row execute function public.enforce_quota();
create trigger shares_quota before insert on public.shares
  for each row execute function public.enforce_quota();

-- ---------- row level security ----------------------------------------

alter table public.journals enable row level security;
alter table public.recipes  enable row level security;
alter table public.shares   enable row level security;

create policy "journals: own row" on public.journals for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "recipes: own rows" on public.recipes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "shares: read own" on public.shares for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "shares: create own" on public.shares for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "shares: delete own" on public.shares for delete to authenticated
  using ((select auth.uid()) = user_id);

-- nobody without an account touches the tables directly
revoke all on public.journals, public.recipes, public.shares from anon;
-- shares are snapshots: they can be made and removed, never edited
revoke update on public.shares from authenticated;

