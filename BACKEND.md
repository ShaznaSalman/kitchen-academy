# Cloud backend

Kitchen Academy works with no backend at all: everything is saved in the browser. Turn on the cloud backend and you get:

- **Accounts:** sign in with an emailed code, or with Google.
- **Sync:** the same journal on your laptop and phone. It keeps working offline and catches up when you're back online.
- **Safe photos:** your photos are stored in your private account, so clearing the browser doesn't lose them.
- **Share links:** a read-only link to one recipe, which anyone can open and save into their own journal.

The backend is [Supabase](https://supabase.com): a Postgres database, login and file storage, on a free plan. There is no server of your own to run, so the app can stay on GitHub Pages.

## How it fits together

```
 Browser (GitHub Pages)                                 Supabase
 ───────────────────────────────────────                ─────────────────────────────────
  app.js, account.js   screens: sign-in, account card,
                       sync badge, share links
        │
  sync.js              finds changes, merges conflicts,
                       works offline, retries
        │
  cloud.js             the only file that talks to   ─►  Auth      email code / Google
                       the backend                   ─►  Database  journals · recipes · shares
        │                                                          (row level security)
  store.js             localStorage + IndexedDB      ─►  Storage   photos/<user id>/…  (private)
                       (the journal on this device)
```

**The device is always in charge of the screen.** Changes save locally straight away, and sync sends them in the background. So the app is just as fast as before, and it works offline.

### Data

| Where | What | One row per |
|---|---|---|
| `journals` | settings, favourites, progress, badges, shopping list, meal plan, diary, collections, cover themes | person |
| `recipes` | a recipe you wrote, a built-in recipe you edited, or a page you decorated | person + recipe |
| `shares` | a frozen copy of one recipe for a share link | link |
| `photos` bucket | your photos and photo stickers, at `photos/<user id>/<photo id>` | photo |

**Sharing with everyone.** Cooks share their own recipes with everyone in the app:

| Table | What | One row per |
|---|---|---|
| `profiles` | each cook's public name, shown as "recipe by …". Only the name: never an email | cook |
| `community_recipes` | a copy of a recipe a cook shared with everyone (its words and drawing; never photos or the rest of the journal) | shared recipe |

Anyone can read these. A signed-in cook can share, update and stop sharing only their own. **To take a recipe down**, tick `hidden` on its row in `community_recipes`: nobody else sees it any more, and its cook can't untick it (they can still delete it). Deleting an account removes that cook's name and shared recipes.

**Content tables.** You edit these, and everyone reads them:

| Table | What | One row per |
|---|---|---|
| `seasons` | cover themes: name, greeting, 2 washi tapes, 3 big drawings, up to 6 floating stickers | theme |
| `season_dates` | when each theme shows | stretch of dates |
| `library_recipes` | the built-in recipes everyone starts with | recipe |
| `swaps` | ingredient swaps on the Kitchen tools page | swap |
| `lessons` | Cooking school lessons and their quizzes | lesson |
| `badges` | the stamps in My kitchen, and the rule that earns each one | stamp |
| `cuisines` | cuisine names and their stamp icons | cuisine |
| `units` | the Kitchen tools converter's units | unit |
| `ingredient_densities` | grams in a cup of an ingredient, for cups ↔ grams | ingredient |
| `pantry_staples` | things the shopping list leaves out (salt, water…) | ingredient |
| `sticker_groups` | the groups in the sticker tray and what's in them | group |
| `style_options` | the look choices: papers, tables, corners, washi, drawing styles, colours, fonts, inks, pens, collection icons, category colours, tab names | choice |
| `app_settings` | single settings: the drawings shown when choosing a style, the washi used in turn on recipe cards, the stickers each kind of recipe page starts with | setting |

A deleted recipe stays as a *tombstone* row (`deleted = true`, no data). That's how your other devices learn that it was deleted.

### How sync works (`js/sync.js`)

1. **Noticing changes.** Every `save()` calls `Sync.touch()`. About a second later, sync compares each recipe, and the rest of the journal, with a fingerprint of what was last synced. Anything different is "changed", and is stamped with the time it changed.
2. **Push:**
   - New photos are sent first, so a recipe never reaches the cloud before its photo.
   - Then changed recipes, in batches, through `sync_push_recipes`.
   - Then the journal, through `sync_push_journal`.
3. **Pull:**
   - Recipes the server stored since last time, with a 2-minute overlap so nothing slips through.
   - Then the journal.
4. **Conflicts:**
   - **The same recipe changed on two devices:** the newest edit wins. The server decides this, and ignores an older edit that arrives late.
   - **The journal changed on two devices:** the server refuses to save over a version the device hasn't seen. The device then does a three-way merge, using the last version both devices agreed on, and tries again. In that merge:
     - something only one device changed is kept
     - items added on either device are kept, and items removed on either device stay removed
     - points and "times cooked" add up
     - if both devices changed the same setting, the device saving last wins
5. **Photos made on another device** download the first time they're shown, then stay on this device.
6. **Housekeeping:** once a day, cloud photos that nothing uses any more are removed, if they're older than 2 days.
7. **When sync runs:** on sign-in, when you come back online, when the tab comes back into view, every 90 seconds while it's open, and after each change. If it fails, it retries with growing waits.
8. **The first time an account syncs on a device:**
   - **If both the account and the device already have a journal,** the app asks whether to put the two together or use the account's only. Either way, the device's old journal is kept and can be brought back from **My kitchen**.
   - **If one side is empty,** it just uploads or downloads.

## Changing the app's content (no code needed)

Open **Supabase → Table Editor**, pick a table, and edit cells like a spreadsheet. Everyone's app picks up the change the next time it opens, or within about 10 minutes if it's already open. The app also keeps its own built-in copy, so it still works offline. If a table is ever empty, the app falls back to that copy.

| To… | Do this |
|---|---|
| change a cover's greeting, drawings or washi | `seasons` → edit `greeting`, `drawings`, `floating` or `tapes`. Use names from the app's theme editor (its search shows them), e.g. `{holly,gingerbread,mistletoe}` |
| add next year's festival dates | `season_dates` → **Insert row**: `season_id` = `ramadan`, `starts_on` / `ends_on` = the dates, `every_year` unticked, `priority` = copy it from that festival's other rows |
| show a theme on the same dates every year | `season_dates` → tick `every_year`. The year is then ignored, so use any year, e.g. `2000-06-03` |
| decide between two themes on the same day | the row with the higher `priority` wins (festivals 90–100, holidays 50–85, seasons 0–60) |
| hide a theme, recipe, swap or lesson | untick `active` |
| add a recipe | `library_recipes` → **Insert row**. Give it a new `id` (letters, numbers, `-` and `_` only) and fill in the rest. `ingredients` and `steps` follow the example in each column's description |
| add a swap | `swaps` → **Insert row** with `missing`, `swap` and an `icon` emoji |
| rename or change a stamp | `badges` → edit `icon`, `title`, `description`, or what earns it: `rule` and `amount` (e.g. `cooked` + `10`). `match_field` + `match_value` count only one category or cuisine, e.g. `cuisine` + `Italian` |
| rename a tab | `style_options` → the row with `kind` = `tab` → edit `label` |
| add a colour theme | `style_options` → **Insert row**: `kind` = `accent`, an `id` like `sunset`, `value` = the main colour (`#e8743b`), `value2` = a pale one (`#fbe2d4`) |
| add a font | `style_options` → `kind` = `title_font` or `hand_font`, `id` = any Google Fonts name, e.g. `Lobster Two`. The app loads it by itself |
| add an ink, pen colour or two-tone pair | `style_options` → `kind` = `ink` / `pen` with `id` = `#colour`, or `duo` with `id` = `#colour:#colour` |
| add stickers to a tray group | `sticker_groups` → edit `items`, e.g. add `gift` to `{holly,mistletoe,…}` |
| add a converter unit | `units` → `factor` is millilitres in one (`volume`) or grams in one (`mass`); `cup_of` is a cup of one ingredient by weight |

Things to know:
- **Look choices drawn by the app's own styles** (papers, tables, corners, washi, drawing styles and tabs) can be renamed, reordered with `sort`, or hidden, but new ones need code. Colours, fonts, inks, pens, collection icons and category colours can be added freely.
- **Keep a stamp's `title` the same** once people have earned it: each journal remembers its stamps by title.
- **Keep a recipe's `id` the same** once people use it. Favourites, edits and cooking history all point to it. To retire a recipe, untick `active` rather than deleting it.
- **Moving festivals:** Ramadan, Eid, Eid al-Adha, Deepavali, Poson and Lunar New Year are filled in up to **2030**, and Easter and Mother's Day up to **2035**. Add later years as rows.
- **Bad values:** the database refuses clearly wrong ones, like a bad id, an unknown difficulty or an end date before the start date. The app quietly replaces anything else that doesn't make sense, such as an unknown drawing name, instead of breaking.
- **Starting over:** `tools/build-content-migration.mjs` rebuilds the content SQL from `js/data.js`. Running that SQL again never overwrites rows that already exist.

## Security

| Risk | What stops it |
|---|---|
| Reading or changing someone else's journal | **Row level security** on every table: you can only reach rows whose `user_id` is your own id. Tested in `tests/db.test.mjs`. |
| Reaching someone else's photos | The bucket is **private**, with no public URLs. Storage rules only allow your own folder, `photos/<your id>/…`. |
| Anyone without an account | The tables are closed to the `anon` role. The only thing a stranger can do is open a share link (`get_shared_recipe`), which returns that one recipe, never who made it. |
| The key in `config.js` | That's the **anon / publishable** key, which is meant to be public. It can only do what the security rules allow. **Never** put the `service_role` / secret key in the app or on GitHub. |
| A share link being guessed | Links are 20 random hex characters (about 76 random bits), checked by the server. You can stop sharing any link at any time. |
| Harmful text inside a shared recipe | `cleanRecipe()` keeps only known fields, trims their lengths and checks every value. All text is escaped before it's shown. Tested with `<img onerror>` and `<script>` recipes. |
| Injected scripts in general | A **Content Security Policy** in `index.html` lets scripts run only from the app itself. The Supabase library is copied into `js/vendor/`, not loaded from a CDN. |
| Changing the shared content | The content tables are read-only through the API, for everyone, including signed-in people. Only you, in the Supabase dashboard, can edit them. Tested in `tests/content.test.mjs`. |
| Huge or junk data | The server checks recipe ids and data size (at most 300 KB per recipe and 1 MB per journal). Each person can have at most 5,000 recipes and 500 share links. Photos are images only, 5 MB at most. |
| Device clocks that are wrong | The server stamps `updated_at` itself. A device can't push its edit time more than 5 minutes into the future. |
| Server functions | All functions run with `search_path = ''`. Supabase's default "everyone may run it" permission is removed from each one. |
| A shared or borrowed computer | **Sign out and clear this device** in My kitchen erases the local copy. |
| Leaving | **Delete my account** removes your photos, then the account, and with it every journal, recipe and share row. |
| Logins | Supabase Auth, with PKCE for sign-in links. No passwords are stored. Codes expire and are rate-limited. |

## Setting it up (about 15 minutes)

### 1. Create the project
1. Sign up at [supabase.com](https://supabase.com) and create a **new project** on the free plan. Pick the region closest to you, and save the database password somewhere safe.
2. Turn on two-factor login for your Supabase account (Account → Security).

### 2. Create the database
1. Open **SQL Editor → New query**.
2. Paste in all of `supabase/migrations/20261210000000_journal_sync.sql` and click **Run**. It creates the tables, security rules, functions and the private `photos` bucket.
3. Click **New query** again, then paste and run `supabase/migrations/20261211000000_content.sql`. It creates the five content tables and fills them with the app's current recipes, themes, festival dates, swaps and lessons. If Supabase warns about a table called `cubes`, click **Run without RLS**: it misread the words "cut into cubes" in a swap, and every real table already turns RLS on.
4. Paste and run `supabase/migrations/20261213000000_more_content.sql`, which adds the rest of the content tables (stamps, units, look choices…). It already includes its own access grants.
5. Paste and run `supabase/migrations/20261214000000_community.sql`, which adds sharing with everyone (cook names and shared recipes).
6. Paste and run `supabase/migrations/20261217000000_easy_meals.sql`. It adds meal types to recipes, the easy-meal recipes and the `appliance_guides` table for the kitchen kit guide. You can run it again safely: it keeps your dashboard edits. Until you run it, the app shows its own built-in copy of these.
7. Paste and run `supabase/migrations/20261218000000_soups_budget.sql`. It adds the soups and the `ingredient_prices` table (and a `price_list` row in `app_settings`) for Cook on a budget. To update prices, edit `ingredient_prices` in the Table Editor and change `updated` in the `price_list` setting.
8. Paste and run `supabase/migrations/20261219000000_market_prices.sql`. It adds the `market_prices` table, starting with the Central Bank report of 16 Dec 2026. To keep it up to date every weekday, see **Live market prices** below.
9. Paste and run `supabase/migrations/20261212000000_grants.sql` too. Newer Supabase projects don't let the app reach a new table until it is granted; without this, sign-in sync and the content tables answer "permission denied".
10. Under **Table Editor**, you should now see `journals`, `recipes`, `shares`, `seasons`, `season_dates`, `library_recipes`, `swaps`, `lessons`, `badges`, `cuisines`, `units`, `ingredient_densities`, `pantry_staples`, `sticker_groups`, `style_options`, `app_settings`, `profiles`, `community_recipes`, `appliance_guides`, `ingredient_prices` and `market_prices`, each with RLS enabled.

*(If you prefer the command line: `npx supabase init`, then `npx supabase link --project-ref <your-ref>`, then `npx supabase db push`.)*

### 3. Set up sign-in
1. Go to **Authentication → URL Configuration**:
   - **Site URL:** `https://shaznasalman.github.io/kitchen-academy/`
   - **Redirect URLs:** add the same address. If you test locally with a small web server, add its address too, e.g. `http://localhost:5500/**`.
2. **Email sending (do this first):** Supabase's built-in email only delivers to your own team's addresses, only about 2 per hour, and on the free plan it won't let you edit the email templates. Send through a Gmail account kept just for the app instead:
   - On that Google account, turn on **2-Step Verification**. Then, at **myaccount.google.com/apppasswords**, create an app password. Never put it in the app or on GitHub.
   - In Supabase, go to **Authentication → Emails → SMTP Settings** and turn on **Enable custom SMTP**. Enter host `smtp.gmail.com`, port `465`, and the Gmail address as both the sender and the username. Enter the app password as the password, and "Kitchen Academy" as the sender name.
   - Under **Authentication → Rate Limits**, raise the emails per hour, e.g. to 30. Gmail sends up to about 500 a day; for more, move to Brevo or Resend.
   - If the Google account's password changes, the app password stops working. Make a new one and paste it in again.
3. Go to **Authentication → Emails → Templates** and paste `supabase/templates/sign-in-code.html` into both **Magic Link** and **Confirm signup**, with the subject "Your Kitchen Academy sign-in code". This adds the 6-digit code to the email, which the app asks for.
4. *(Optional)* **Google sign-in:** Authentication → Providers → Google. Follow Supabase's guide to create the Google client, then set `google: true` in `js/config.js`.

### 4. Connect the app
Open **Project Settings → API** and copy the **Project URL** and the **anon / publishable** key into `js/config.js`:

```js
const CLOUD_CONFIG={
  url:'https://<your-ref>.supabase.co',
  anonKey:'<anon or publishable key>',
  google:false,
  siteUrl:'https://shaznasalman.github.io/kitchen-academy/'
};
```

Commit and push. When GitHub Pages updates, a **☁ Sign in** badge appears in the header, and an account card appears in **My kitchen**.

### 5. Try it
1. Sign in on your laptop. The badge should say **☁ Synced**.
2. Open the site on your phone and sign in with the same email. Your recipes and photos should arrive.
3. Change something on one device, and refresh the other.

### 6. Hosting on Netlify instead (optional)
The app works on Netlify too, and `netlify.toml` gives it stronger security headers there, including one that stops other sites from showing your journal inside a frame (GitHub Pages can't do that).
1. On [netlify.com](https://netlify.com), choose **Add new site → Import an existing project → GitHub**, and pick `kitchen-academy`.
2. Leave the build command empty and the publish directory as `.` (the settings file already says this). Click **Deploy**.
3. Copy your Netlify address (for example `https://kitchen-academy.netlify.app/`). In Supabase, go to **Authentication → URL Configuration** and add it under **Redirect URLs**. If Netlify becomes your main address, make it the **Site URL** too, and change `siteUrl` in `js/config.js`.

Sign-in links send you back to whichever address you asked from, so GitHub Pages and Netlify can both work at once, as long as both are in Redirect URLs. Each address keeps its own copy of the journal on the device until you sign in.

**Google sign-in on Netlify** needs nothing extra beyond step 3. Google always sends people back to Supabase (`https://<your-ref>.supabase.co/auth/v1/callback`, the one redirect address in your Google client), and Supabase then sends them on to the Netlify or GitHub Pages address they came from, if that address is in Redirect URLs. The Netlify security headers allow this: the trip to Google is an ordinary page change, and the last step talks only to `*.supabase.co`. Don't add the Netlify address to the Google client, and remember `google: true` in `js/config.js`, or the Google button won't show on either site.

## Live market prices

The app can show current market prices from two government reports:

- the **Central Bank of Sri Lanka's Daily Price Report**: each weekday, with retail prices at Pettah, Narahenpita, Dambulla and Negombo (fish)
- **HARTI's Weekly Food Commodities Bulletin**: once a week, with retail prices at about 35 markets around the island, including Kandy, Kegalle, Badulla, Ratnapura, Kalutara, Puttalam, Batticaloa, Vavuniya and Jaffna. HARTI is the Hector Kobbekaduwa Agrarian Research and Training Institute. Its bulletin comes out a week or two after the week it covers, and a market is sometimes left blank for a week.

A small Supabase function, `supabase/functions/update-prices`, reads the newest report of each kind and saves its prices into `market_prices`. In Cook on a budget, each cook taps **use my location** or picks their town from a list. The app keeps only the town's name on their device, never their position. For each ingredient it uses the nearest market within 80 km that has a price for it. When two markets are about as close (for example Dambulla, which is in both reports), it uses the newer price. If no market is close enough, it uses the average for the whole country.

Together the reports cover about 30 ingredients: rice, vegetables, onions, potatoes, dhal, coconut, coconut oil, sugar, eggs, fruit, fish, chicken, beef, pork and mutton. Every other ingredient keeps its price from `ingredient_prices`, and anyone's own prices always come first. Supermarkets such as Keells and Cargills have no public price feed, and copying their websites would break their terms, so the app only links to them.

To switch it on (about 5 minutes; you need the Supabase CLI, which `npx` downloads for you):

1. Make up a long random secret, for example by running `node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"`. Keep it out of the app and out of GitHub.
2. `npx supabase login`, then `npx supabase link --project-ref qcayszinoqkbdoqrbedt`
3. `npx supabase secrets set PRICES_CRON_SECRET=<your secret>`
4. `npx supabase functions deploy update-prices --no-verify-jwt` (the function checks the secret itself)
5. Try it: `curl -X POST "https://qcayszinoqkbdoqrbedt.supabase.co/functions/v1/update-prices?source=cbsl" -H "x-cron-secret: <your secret>"`, then the same with `?source=harti`. Each answers with the report date and how many prices it saved, or "already have the newest report".
6. In the SQL editor, open `supabase/setup/schedule_price_updates.sql`, put the same secret where it says `PASTE-THE-SAME-SECRET-HERE`, and run it. The Central Bank job then runs every weekday at 19:30 Sri Lanka time, and the HARTI job on Tuesdays and Fridays at 20:00. Run the file only once, because the secret is saved in Supabase Vault.

The function works out the item and its unit from each report. For example, bananas sold per kg become a price per banana, samba and nadu rice are averaged into "rice", and HARTI's price ranges ("400− 480") become their middle. It drops Central Bank prices after two weeks and HARTI prices after six, so a market that stops reporting an item drops out. If a report's layout changes, the function reports an error instead of saving wrong prices: a HARTI table whose columns no longer match is skipped. You can then fix the reader in `supabase/functions/update-prices/parse.js`, which `tests/prices-report.test.mjs` checks against real reports.

## Good to know
- **Free plan limits:** about 500 MB of database and 1 GB of photo storage. A journal uses very little database space, and photos are shrunk to at most 1500 px before saving.
- **Free projects pause after a week without any visits.** Open the Supabase dashboard to wake one up. The app keeps working offline in the meantime.
- **Keep saving a backup now and then** from My kitchen (**⬇ Save a backup**). The free plan doesn't include downloadable database backups.
- Opening `index.html` straight from your computer (a `file://` address) works, including signing in with the emailed code. Sign-in *links* and Google only work on the hosted site.

## Tests

```
npm install
npm test        # runs the real migration in an in-memory Postgres (PGlite) and checks every security rule
```

`tests/db.test.mjs` checks:
- people can only see and change their own rows
- strangers can't read anything
- the newest recipe edit wins, and a clock set far into the future can't pin a recipe forever
- the journal is never saved over a version the device hasn't seen
- bad input is refused
- share links can't be listed or edited by others, and can't be guessed
- photo folders are private
- deleting an account removes exactly that person's data

## Files

| File | What it is |
|---|---|
| `supabase/migrations/…_journal_sync.sql` | tables, row level security, server functions, the photo bucket |
| `supabase/migrations/…_content.sql` | the content tables and their starting rows (made by `tools/build-content-migration.mjs`) |
| `supabase/migrations/…_easy_meals.sql` | meal types on recipes, the easy-meal recipes, the kitchen kit guide table |
| `supabase/migrations/…_soups_budget.sql` | the soups and the ingredient price list |
| `supabase/migrations/…_market_prices.sql` | the market prices table (Central Bank and HARTI reports), and the price items added since |
| `supabase/functions/update-prices/` | the price job: reads the Central Bank and HARTI reports (`parse.js`) and saves market prices (`index.ts`) |
| `supabase/setup/schedule_price_updates.sql` | runs that job on a schedule (pg_cron); run once, with your secret |
| `js/budget.js` | Cook on a budget: recipe costs, the budget page, market choice and the price list (#/budget) |
| `js/kit.js` | the easy-meal buttons, the kitchen kit guide (#/gear) and the install card |
| `sw.js`, `js/pwa.js`, `manifest.webmanifest`, `icons/` | install as an app and work offline. Add any new file the page loads to `SHELL` in `sw.js` and change `VERSION` (a test checks this) |
| `supabase/templates/sign-in-code.html` | the sign-in email, with the code in it |
| `js/config.js` | project URL and public key (empty = no cloud) |
| `netlify.toml` | Netlify settings: no build step, security headers |
| `js/vendor/supabase-2.120.0.js` | the Supabase client library (MIT licence, copied in) |
| `js/cloud.js` | every call to the backend |
| `js/community.js` | sharing with everyone: the "from other cooks" strip, #/cooks, #/c/<id>, cook names |
| `js/content.js` | loads the content tables, checks them, and keeps a copy on the device |
| `js/sync.js` | the sync engine |
| `js/account.js` | sign-in, the sync badge, the account card, share links, the shared-recipe page |
| `tests/` | the database tests, and a small stand-in for Supabase's `auth` and `storage` |

## The family cookbook

One-time setup: in Supabase, open **SQL Editor**, paste all of `supabase/migrations/20261220000000_family_cookbook.sql` and run it. It only adds tables and functions whose names start with `family_`, and it is safe to run again.

| Table | Holds |
| --- | --- |
| `family_groups` | each family and its invite code |
| `family_members` | who is in it, the name the others see, and who runs it (one family per account) |
| `family_recipes` | the shared recipes, with who added each one, who changed it last, and when |
| `family_history` | the last 10 versions of each recipe |

- When `recipe_id` matches a library recipe, that row is the family's own version of it.
- Only people in the family can read its rows. Nobody can write to the tables directly: changes go through `family_save` and `family_remove`, which take the person's identity from their sign-in.
- If two people change the same recipe, the second one is asked which version to keep. The other stays in the history.
- Photos are not shared. They stay in each person's own private storage.
- When the last person leaves, the family and its recipes are deleted. Everyone keeps a copy in their own journal.

## The admin panel

One-time setup in Supabase's **SQL Editor**:

1. Paste all of `supabase/migrations/20261221000000_admin.sql` and run it. It is safe to run again.
2. Sign in to the app once with the account that should be the admin. Then run this with that email address. Don't save your email in this repository, because it is public:

       insert into public.app_admins (user_id) select id from auth.users where email = 'YOUR-EMAIL' on conflict do nothing;

   To remove an admin: `delete from public.app_admins where user_id = (select id from auth.users where email = 'THEIR-EMAIL');`
3. Open the app, then **My kitchen → Looking after the app** (or add `#/admin` to the address).

The page code is public, like the rest of the app. That's fine: the database checks on every request that the person is in `app_admins`.

**What is counted.** Each device gets a random number and is counted once a day, with whether it's a phone, tablet or computer, whether the app is installed, and whether someone has signed in on it. No names, emails or places are kept with it. People can turn it off on the About & privacy page. Visits from `localhost` aren't counted. The counts are a good guide, not exact: someone with two devices counts twice, and clearing the browser makes a device look new.

## Releasing an update

1. Change `VERSION` in `sw.js` every time. That is how open copies of the app find out there's a newer one and show "A new version is ready".
2. For something people should know about, add an entry at the top of `NEWS` in `js/updates.js`. People who have used the app before see it once.
3. Push to GitHub.

For a message without a release, use **Tell everyone something** in the admin panel.

Set `contact` in `js/config.js` to show an email address on the About & privacy page. It will be public.

**This Supabase project is only for Kitchen Academy.** Deleting an account deletes the person’s login and everything tied to it, so other apps should have their own projects.

## Mini pancakes and finger foods

Run `supabase/migrations/20261222000000_little_bites.sql` once (safe to run again). Until then the app shows its own copies of these recipes; afterwards you can edit or hide them in `library_recipes` like the others.
