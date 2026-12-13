-- =====================================================================
-- Kitchen Academy — recipes shared with everyone in the app
--
--   profiles           each cook's public name ("by …"), chosen by them
--   community_recipes  recipes people chose to share with everyone
--
-- Anyone can read shared recipes and cook names. Signed-in people can share,
-- update and stop sharing only their own. You (the dashboard) can hide any
-- shared recipe by ticking `hidden`; its cook can't untick it. Photos, notes
-- outside the recipe, and the rest of each journal are never shared.
-- Run it once: it creates tables.
-- =====================================================================

create table public.profiles (
  user_id      uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null,
  updated_at   timestamptz not null default now(),
  constraint profiles_name_ok check (
    length(display_name) between 1 and 40
    and display_name = btrim(display_name)
    and display_name !~ '[[:cntrl:]<>]')
);
comment on table public.profiles is 'Each cook''s public name, shown as "by …" on the recipes they share. Only the name is here: never an email.';

create table public.community_recipes (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (user_id) on delete cascade,
  recipe_id  text not null check (recipe_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  snapshot   jsonb not null,
  hidden     boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_one_per_recipe unique (user_id, recipe_id),
  constraint community_snapshot_is_object check (jsonb_typeof(snapshot) = 'object'),
  constraint community_snapshot_size check (pg_column_size(snapshot) <= 200000)
);
create index community_recent_idx on public.community_recipes (updated_at desc) where not hidden;
comment on table  public.community_recipes is 'Recipes cooks shared with everyone. Tick hidden to take one down; its cook cannot undo that.';
comment on column public.community_recipes.hidden is 'ticked: nobody but its cook sees it (they can still delete it)';

-- ---------- housekeeping ----------------------------------------------------
create function public.community_touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger profiles_touch  before update on public.profiles          for each row execute function public.community_touch();
create trigger community_touch before update on public.community_recipes for each row execute function public.community_touch();

create function public.community_quota() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.community_recipes where user_id = new.user_id) >= 200 then
    raise exception 'You can share up to 200 recipes with everyone' using errcode = '54000';
  end if;
  return new;
end $$;
create trigger community_quota before insert on public.community_recipes for each row execute function public.community_quota();
revoke execute on function public.community_touch(), public.community_quota() from public, anon, authenticated;

-- ---------- who may do what ------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.community_recipes enable row level security;

create policy "anyone can read cook names" on public.profiles for select to anon, authenticated using (true);
create policy "set your own name"          on public.profiles for insert to authenticated with check (user_id = auth.uid());
create policy "change your own name"       on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "anyone can read shared recipes" on public.community_recipes for select to anon, authenticated
  using (not hidden or user_id = auth.uid());
create policy "share your own"     on public.community_recipes for insert to authenticated with check (user_id = auth.uid() and not hidden);
create policy "update your own"    on public.community_recipes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "stop sharing yours" on public.community_recipes for delete to authenticated using (user_id = auth.uid());

-- only the columns people may set themselves (so nobody can un-hide a recipe, or move one to someone else)
revoke all on public.profiles, public.community_recipes from anon, authenticated;
grant select on public.profiles, public.community_recipes to anon, authenticated;
grant insert (user_id, display_name), update (display_name) on public.profiles to authenticated;
grant insert (user_id, recipe_id, snapshot), update (snapshot), delete on public.community_recipes to authenticated;
