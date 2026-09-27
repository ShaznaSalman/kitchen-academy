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

-- ---------- sync functions (run as the caller, so RLS still applies) ----

-- Save a batch of recipes. For each one the newest device edit wins:
-- an older edit arriving late is ignored. Returns what the server now holds
-- for those recipes, so the device can take the winner straight away.
create function public.sync_push_recipes(p_rows jsonb)
returns table (id text, data jsonb, deleted boolean, client_updated_at timestamptz, updated_at timestamptz)
language plpgsql security invoker set search_path = '' as $$
#variable_conflict use_column
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 200 then
    raise exception 'a batch is a list of at most 200 recipes' using errcode = '22023';
  end if;

  insert into public.recipes as r (user_id, id, data, deleted, client_updated_at)
  select distinct on (x.id) uid, x.id, x.data, coalesce(x.deleted, false),
         least(coalesce(x.client_updated_at, now()), now() + interval '5 minutes')
  from jsonb_to_recordset(p_rows) as x (id text, data jsonb, deleted boolean, client_updated_at timestamptz)
  order by x.id, x.client_updated_at desc nulls last
  on conflict (user_id, id) do update
    set data = excluded.data, deleted = excluded.deleted, client_updated_at = excluded.client_updated_at
    where r.client_updated_at <= excluded.client_updated_at;

  return query
    select r.id, r.data, r.deleted, r.client_updated_at, r.updated_at
    from public.recipes r
    where r.user_id = uid and r.id in (select x.id from jsonb_to_recordset(p_rows) as x (id text));
end $$;

-- Save the journal. p_base is the updated_at the device last saw; if someone
-- else saved in between, nothing is written and the newer journal comes back
-- (applied = false) so the device can merge the two and try again.
create function public.sync_push_journal(p_data jsonb, p_base timestamptz)
returns table (data jsonb, updated_at timestamptz, applied boolean)
language plpgsql security invoker set search_path = '' as $$
#variable_conflict use_column
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;

  if p_base is not null then
    update public.journals j set data = p_data where j.user_id = uid and j.updated_at = p_base;
    if found then
      return query select j.data, j.updated_at, true from public.journals j where j.user_id = uid;
      return;
    end if;
  end if;

  insert into public.journals as j (user_id, data) values (uid, p_data)
  on conflict (user_id) do nothing;
  if found then
    return query select j.data, j.updated_at, true from public.journals j where j.user_id = uid;
    return;
  end if;

  return query select j.data, j.updated_at, false from public.journals j where j.user_id = uid;
end $$;

-- ---------- share links -----------------------------------------------

-- Anyone with the link may read the snapshot — and only the snapshot:
-- never who made it, nor any other row.
create function public.get_shared_recipe(p_slug text)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select s.snapshot from public.shares s
  where p_slug ~ '^[a-f0-9]{20}$' and s.slug = p_slug;
$$;

-- ---------- leaving -----------------------------------------------------

-- Deletes the caller's account; journals, recipes and shares go with it
-- (on delete cascade). The app removes the photos first through the
-- storage API, because storage files cannot be deleted from SQL.
create function public.delete_my_account()
returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  delete from auth.users where id = uid;
end $$;

-- Supabase lets everyone run new functions by default: lock each one down.
revoke execute on function public.stamp_row()                        from public, anon, authenticated;
revoke execute on function public.enforce_quota()                    from public, anon, authenticated;
revoke execute on function public.sync_push_recipes(jsonb)           from public, anon;
revoke execute on function public.sync_push_journal(jsonb, timestamptz) from public, anon;
revoke execute on function public.delete_my_account()                from public, anon;
revoke execute on function public.get_shared_recipe(text)            from public;
grant  execute on function public.sync_push_recipes(jsonb)           to authenticated;
grant  execute on function public.sync_push_journal(jsonb, timestamptz) to authenticated;
grant  execute on function public.delete_my_account()                to authenticated;
grant  execute on function public.get_shared_recipe(text)            to anon, authenticated;

-- ---------- photos ------------------------------------------------------

-- private bucket: no public URLs; pictures only, at most 5 MB each
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- each person may only touch files inside the folder named after their own id
create policy "photos: read own" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: replace own" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos: remove own" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
