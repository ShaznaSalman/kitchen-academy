-- =====================================================================
-- Kitchen Academy — table access for the app
--
-- Newer Supabase projects no longer let the app's keys (anon = visitors,
-- authenticated = signed-in people) reach a new table until it is granted.
-- Row Level Security still decides WHICH rows each person sees; these grants
-- only open the door to the table. Safe to run more than once.
-- =====================================================================

-- signed-in people: their own journal, recipes and share links (RLS limits it to their rows)
grant select, insert, update, delete on public.journals to authenticated;
grant select, insert, update, delete on public.recipes  to authenticated;
grant select, insert, delete         on public.shares   to authenticated;

-- everyone: read the owner's content (RLS limits it to active rows); no writes
grant select on public.seasons, public.season_dates, public.library_recipes, public.swaps, public.lessons to anon, authenticated;
