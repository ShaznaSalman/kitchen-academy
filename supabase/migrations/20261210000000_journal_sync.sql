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

