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

