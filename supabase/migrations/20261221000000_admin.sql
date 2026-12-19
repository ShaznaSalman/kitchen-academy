-- =====================================================================
-- Kitchen Academy — usage counts, messages to everyone, reports, and the admin panel
--
--   app_admins    who may open the admin panel (you add yourself: see BACKEND.md)
--   app_devices   one row per phone or computer: a random number, never a name or email
--   app_days      which devices opened the app on which day (kept for 400 days)
--   app_notices   a short message shown to everybody in the app
--   app_reports   shared recipes people reported
--
-- Nobody can read or write these tables directly, except that everyone can read the
-- message that is showing. Everything else goes through the functions below, and the
-- admin_… functions refuse anyone who isn't in app_admins.
-- Safe to run more than once.
-- =====================================================================

create table if not exists public.app_admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
create table if not exists public.app_devices (
  id         uuid primary key,
  first_seen date not null,
  last_seen  date not null,
  kind       text not null check (kind in ('phone', 'tablet', 'computer')),
  installed  boolean not null default false,
  signed_in  boolean not null default false
);
create index if not exists app_devices_first_idx on public.app_devices (first_seen);
create table if not exists public.app_days (
  day    date not null,
  device uuid not null references public.app_devices (id) on delete cascade,
  primary key (day, device)
);
create table if not exists public.app_notices (
  id         bigint generated always as identity primary key,
  body       text not null check (length(btrim(body)) between 1 and 280 and body !~ '[<>]'),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.app_reports (
  id           bigint generated always as identity primary key,
  community_id uuid not null references public.community_recipes (id) on delete cascade,
  reason       text not null check (reason in ('rude', 'unsafe', 'copied', 'spam', 'other')),
  note         text not null default '' check (length(note) <= 500),
  reporter     uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  handled      boolean not null default false
);
create index if not exists app_reports_open_idx on public.app_reports (community_id) where not handled;

alter table public.app_admins  enable row level security;
alter table public.app_devices enable row level security;
alter table public.app_days    enable row level security;
alter table public.app_notices enable row level security;
alter table public.app_reports enable row level security;
revoke all on public.app_admins, public.app_devices, public.app_days, public.app_notices, public.app_reports from public, anon, authenticated;
drop policy if exists "everyone reads the message that is showing" on public.app_notices;
create policy "everyone reads the message that is showing" on public.app_notices for select to anon, authenticated using (active);
grant select (id, body, created_at) on public.app_notices to anon, authenticated;

-- the day in Sri Lanka, so "today" means today for the people running it
create or replace function public.app_today() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Colombo')::date $$;

-- ---------- what everybody's app may do ---------------------------------------
-- "this device opened the app today". At most 3000 new devices a day, so it can't be flooded.
create or replace function public.app_ping(p_id uuid, p_kind text, p_installed boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare t date := public.app_today();
begin
  if p_id is null then return; end if;
  update public.app_devices set last_seen = t, kind = p_kind, installed = coalesce(p_installed, false) or installed, signed_in = signed_in or auth.uid() is not null where id = p_id;
  if not found then
    if (select count(*) from public.app_devices where first_seen = t) >= 3000 then return; end if;
    insert into public.app_devices (id, first_seen, last_seen, kind, installed, signed_in) values (p_id, t, t, p_kind, coalesce(p_installed, false), auth.uid() is not null) on conflict (id) do nothing;
  end if;
  insert into public.app_days (day, device) values (t, p_id) on conflict do nothing;
  if random() < 0.01 then delete from public.app_days where day < t - 400; end if;
end $$;

-- stop counting this device and forget it
create or replace function public.app_forget(p_id uuid) returns void
language sql security definer set search_path = '' as $$ delete from public.app_devices where id = p_id $$;

create or replace function public.app_report(p_recipe uuid, p_reason text, p_note text default '') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.community_recipes where id = p_recipe and not hidden) then raise exception 'That recipe isn''t shared any more'; end if;
  -- one open report each, and a limit so nobody can flood the list
  if auth.uid() is not null and exists (select 1 from public.app_reports where community_id = p_recipe and reporter = auth.uid() and not handled) then return; end if;
  if (select count(*) from public.app_reports where community_id = p_recipe and not handled) >= 20
    or (select count(*) from public.app_reports where created_at > now() - interval '1 day') >= 300 then return; end if;
  insert into public.app_reports (community_id, reason, note, reporter) values (p_recipe, p_reason, left(btrim(coalesce(p_note, '')), 500), auth.uid());
end $$;

-- ---------- the admin panel ---------------------------------------------------
create or replace function public.app_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.app_admins where user_id = auth.uid()) $$;
create or replace function public.admin_check() returns void
language plpgsql stable security definer set search_path = '' as $$
begin if not public.app_is_admin() then raise exception 'Only an admin can do that' using errcode = '42501'; end if; end $$;

-- numbers only: no names, no emails, nobody's private recipes
create or replace function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare t date := public.app_today();
begin
  perform public.admin_check();
  return jsonb_build_object(
    'today', t,
    'active_today', (select count(*) from public.app_days where day = t),
    'active_7', (select count(distinct device) from public.app_days where day > t - 7),
    'active_30', (select count(distinct device) from public.app_days where day > t - 30),
    'devices', (select count(*) from public.app_devices),
    'new_7', (select count(*) from public.app_devices where first_seen > t - 7),
    'back', (select count(*) from public.app_devices where last_seen > first_seen),
    'installed', (select count(*) from public.app_devices where installed),
    'kinds', (select coalesce(jsonb_object_agg(kind, n), '{}') from (select kind, count(*) n from public.app_devices group by kind) k),
    'days', (select jsonb_agg(jsonb_build_object('d', d::date, 'n', (select count(*) from public.app_days a where a.day = d::date)) order by d) from generate_series(t - 29, t, interval '1 day') d),
    'accounts', (select count(*) from auth.users),
    'accounts_7', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'recipes', (select count(*) from public.recipes where not deleted),
    'shared', (select count(*) from public.community_recipes),
    'families', (select count(*) from public.family_groups),
    'family_people', (select count(*) from public.family_members),
    'family_recipes', (select count(*) from public.family_recipes where not deleted),
    'photo_bytes', (select coalesce(sum((metadata->>'size')::bigint), 0) from storage.objects where bucket_id = 'photos'),
    'db_bytes', pg_database_size(current_database()),
    'prices', (select max(reported_on) from public.market_prices),
    'reports', (select count(*) from public.app_reports where not handled),
    'notice', (select body from public.app_notices where active order by id desc limit 1));
end $$;

create or replace function public.admin_shared() returns table (id uuid, name text, cook text, hidden boolean, updated_at timestamptz, reports bigint, reasons jsonb)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.admin_check();
  return query select c.id, c.snapshot->>'name', p.display_name, c.hidden, c.updated_at, count(r.id),
      coalesce(jsonb_agg(jsonb_build_object('why', r.reason, 'note', r.note, 'at', r.created_at) order by r.created_at desc) filter (where r.id is not null), '[]')
    from public.community_recipes c join public.profiles p on p.user_id = c.user_id
      left join public.app_reports r on r.community_id = c.id and not r.handled
    group by c.id, p.display_name order by count(r.id) desc, c.updated_at desc limit 200;
end $$;

-- hide or show a shared recipe; either way its reports are dealt with
create or replace function public.admin_hide(p_recipe uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_check();
  update public.community_recipes set hidden = p_hidden where id = p_recipe and hidden is distinct from p_hidden;
  update public.app_reports set handled = true where community_id = p_recipe and not handled;
end $$;

-- the message everyone sees (empty: take it down)
create or replace function public.admin_notice(p_body text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.admin_check();
  update public.app_notices set active = false where active;
  if length(btrim(coalesce(p_body, ''))) > 0 then insert into public.app_notices (body) values (btrim(p_body)); end if;
end $$;

revoke all on function public.app_today(), public.app_ping(uuid, text, boolean), public.app_forget(uuid), public.app_report(uuid, text, text), public.app_is_admin(), public.admin_check(),
  public.admin_overview(), public.admin_shared(), public.admin_hide(uuid, boolean), public.admin_notice(text) from public, anon, authenticated;
grant execute on function public.app_ping(uuid, text, boolean), public.app_forget(uuid), public.app_report(uuid, text, text) to anon, authenticated;
grant execute on function public.app_is_admin(), public.admin_overview(), public.admin_shared(), public.admin_hide(uuid, boolean), public.admin_notice(text) to authenticated;
