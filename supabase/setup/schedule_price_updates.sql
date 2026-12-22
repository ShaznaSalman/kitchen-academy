-- =====================================================================
-- Kitchen Academy — keep market prices up to date
--
-- Run this in the SQL editor after putting the update-prices function on Supabase
-- (BACKEND.md → "Live market prices"). Nothing to fill in, and safe to run again.
--
--   update-market-prices   the Central Bank's daily report: 19:30 Sri Lanka time
--                          (14:00 UTC), Monday to Friday
--   update-harti-prices    HARTI's weekly bulletin: 20:00 Sri Lanka time on Tuesdays
--                          and Fridays (it comes out a week or two after the week it
--                          covers; a run with nothing new does nothing)
--
-- It also runs the Central Bank update once straight away. About a minute later, see what
-- happened with:  select status_code, content from net._http_response order by created desc limit 5;
--
-- To stop them: select cron.unschedule('update-market-prices'); select cron.unschedule('update-harti-prices');
-- =====================================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- a secret only the database knows: it makes one for itself the first time
do $$ begin
  if not exists (select 1 from vault.secrets where name = 'prices_cron_secret') then
    perform vault.create_secret(gen_random_uuid()::text || gen_random_uuid()::text, 'prices_cron_secret', 'sent with every call to the update-prices function');
  end if;
end $$;

-- the function asks "is this the right secret?"; it never gets to see it, and nobody else may ask
create or replace function public.price_job_ok(p_secret text) returns boolean
language sql stable security definer set search_path = '' as
$$ select coalesce(length(p_secret) > 20 and exists (select 1 from vault.decrypted_secrets where name = 'prices_cron_secret' and decrypted_secret = p_secret), false) $$;
revoke all on function public.price_job_ok(text) from public, anon, authenticated;
grant execute on function public.price_job_ok(text) to service_role;

create or replace function public.price_job_run(p_source text) returns bigint
language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://qcayszinoqkbdoqrbedt.supabase.co/functions/v1/update-prices?source=' || p_source,
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'prices_cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000)
$$;
revoke all on function public.price_job_run(text) from public, anon, authenticated;

select cron.schedule('update-market-prices', '0 14 * * 1-5', $$select public.price_job_run('cbsl')$$);
select cron.schedule('update-harti-prices', '30 14 * * 2,5', $$select public.price_job_run('harti')$$);

-- and once now
select public.price_job_run('cbsl') as started;
