-- =====================================================================
-- Kitchen Academy — keep market prices up to date
--
-- Run this ONCE in the SQL editor, after deploying the update-prices function
-- (see BACKEND.md → "Live market prices"). Replace PASTE-THE-SAME-SECRET-HERE
-- with the secret you set as PRICES_CRON_SECRET. The secret is kept in
-- Supabase Vault, not in this file or the app.
--
--   update-market-prices   the Central Bank's daily report: 19:30 Sri Lanka time
--                          (14:00 UTC), Monday to Friday
--   update-harti-prices    HARTI's weekly bulletin: 20:00 Sri Lanka time on Tuesdays
--                          and Fridays (it comes out a week or two after the week it
--                          covers; a run with nothing new does nothing)
--
-- To stop them: select cron.unschedule('update-market-prices'); select cron.unschedule('update-harti-prices');
-- To see runs:  select * from cron.job_run_details order by start_time desc limit 10;
-- To see what the function answered: select * from net._http_response order by created desc limit 5;
-- =====================================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

select vault.create_secret('PASTE-THE-SAME-SECRET-HERE', 'prices_cron_secret', 'x-cron-secret for the update-prices function');

select cron.schedule('update-market-prices', '0 14 * * 1-5', $$
  select net.http_post(
    url := 'https://qcayszinoqkbdoqrbedt.supabase.co/functions/v1/update-prices?source=cbsl',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'prices_cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000)
$$);

select cron.schedule('update-harti-prices', '30 14 * * 2,5', $$
  select net.http_post(
    url := 'https://qcayszinoqkbdoqrbedt.supabase.co/functions/v1/update-prices?source=harti',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'prices_cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000)
$$);
