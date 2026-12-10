# Kitchen Academy: a recipe journal

A vintage, scrapbook-style recipe journal. Each recipe opens as a spiral-bound notebook spread with watercolour drawings, washi tape and handwritten notes. Every step explains why it matters, and you can add your own recipes and photos and decorate every page.

**Live demo:** https://shaznasalman.github.io/kitchen-academy/

## Features

- **Recipe journal:** your recipes appear as polaroids on a table. You can search them and filter by category, level, favourites or cuisine.
- **Recipes from around the world:** 51 built-in recipes, including Japanese (maki rolls, strawberry mochi, matcha latte), Korean bibimbap, Thai pad thai, Spanish paella and churros, French crêpes, Italian tiramisu and margherita pizza, Greek salad, Belgian waffles, Chinese dumplings, shakshuka, avocado toast, mango lassi, Indian (dal tadka, biryani, samosas, naan, masala dosa, chai, gulab jamun), Sri Lankan (egg hoppers, kottu roti, pol sambol, chicken curry, watalappan, string hoppers), Middle Eastern (hummus, falafel, shawarma, tabbouleh, kofta, baklava) and fast food (smash burgers, fries, tacos, fried chicken, donuts, milkshakes, popcorn).
- **Recipe pages:** each page is an open spiral notebook. Ingredients scale with the number of servings and can be ticked off. Each step has a timer and a "why it works" note.
- **Your own recipes:** creating and editing happen on the notebook spread itself: type the title, ingredients (one per line, Enter for the next) and numbered steps straight onto the pages, and drop stickers onto either page. A tray along the bottom holds stickers, drawings, photos and page style, and can be hidden. Ingredient amounts such as "1 ½ cups flour" are understood, so they scale too. Times in the steps become timer buttons.
- **Photos:** add as many photos as you like to a recipe: upload, drag in, paste, or link them. They appear as instant-film polaroids, and you can write a caption on each one. They are resized and saved in the browser (IndexedDB). You can also add photos to the built-in recipes. Open any photo to page through them with the arrows or the ← → keys; recipe cards show how many photos they have. Captions can be typed straight onto the polaroid’s white strip, on the recipe page or in the editor.
- **Decorate:** drag stickers around each page, and rotate, resize, duplicate or remove them. There are over 210 hand-drawn stickers in tabs (doodles, herbs and flowers, spices, veg, mushrooms, fruit, kitchen things, words, food from around the world), plus emoji, your own written words, and uploaded pictures. Give any sticker a white die-cut edge, and recolour doodles and words. Each page can have its own paper (17 kinds, from index card and music sheet to watercolour wash), colour (15), washi tape (18), title lettering (9), corner (gingham, polka, candy stripe, floral, hearts, photo corners, ribbon bookmark, lace doily, washi tape) and drawing style.
- **Drawing styles:** every drawing can be shown in thirteen styles: painted, watercolour, coloured pencil, bold doodle, line art, ink doodle (pen outlines with fine hatching, in cobalt blue or any ink colour you pick), gouache, two-tone print (pick the two ink colours from presets or mix your own), kawaii (pastel colours and little faces), crayon scribble, pixel art, cross-stitch and bead art. The last three rebuild each drawing on a grid of pixels, stitches or beads. Pick one for the whole journal in **My kitchen**, or a different one for a single page.
- **Make it yours:** set the journal title, table background, handwriting font, title font, main colour and default paper.
- **Cook mode:** a full-screen, hands-free view that shows one step at a time. The screen stays on, the text can be made bigger, steps can be read aloud, and the space bar or a tap on the text moves to the next step. Finished timers chime a few times wherever you are.
- **Meal planner:** a week laid out on a notebook spread. Drag recipes from the recipe box onto the days (or tap “add a dish”), keep notes for the week, and add every ingredient for the week to the shopping list in one go.
- **What can I cook?:** tick what is in your fridge and cupboard on the fridge-door magnets, and recipes are ranked by how few things are missing. Missing items can go straight onto the shopping list.
- **Cooking diary:** tapping “I made this” adds a dated diary entry with a star rating and a note, shown as a little log on the recipe page.
- **Share:** save any recipe as a picture card in its page’s paper, colours, lettering and drawing style, share it, or save it as a PDF. Files are named after the recipe.
- **Measurements and pan size:** show any recipe as written, in metric (g, ml) or in cups and ounces, and scale it for a different round or rectangular pan.
- **Collections:** your own named groups of recipes, such as “Sunday lunch”, shown as divider tabs on the home page.
- **Seasonal cover:** the front page dresses up for the month: New Year, Thai Pongal, winter, Lunar New Year, Valentine’s, Ramadan and Eid, spring, Easter, Avurudu, Mother’s Day, Vesak, Eid al-Adha, Poson, summer, autumn, Halloween, Deepavali and Christmas (festivals that move each year use approximate dates). In My kitchen you can let it follow the calendar, pick any season yourself, or turn it off, and customise any season’s greeting, drawings, floating stickers and washi tapes.
- **Your own cover themes:** in My kitchen, tap **＋ make your own theme** to give a birthday, anniversary or exam week its own name, greeting, drawings, floating stickers and washi. Choose the dates it shows (once, or every year). On those dates it takes over from the calendar season. Edit or delete it at any time.
- **Festive drawings:** holly, mistletoe, snowflakes, gold sparkles, a gift box, gingerbread, a red lantern, dumplings, an oil lamp, a kolam, a Pongal pot, sugar cane and Easter eggs. Find them in the theme editor and in the new **❄ Festive** sticker group.
- **Cooking school:** lessons on index cards with quizzes. **Kitchen tools:** 26 ingredient swaps on little cards, unit and oven converters and timers.
- **Shopping list:** a notepad that you can fill from any recipe in one click.
- **My kitchen:** shows your stats and stamps. You can also save and open backup files of the whole journal, photos included.
- **Print:** every notebook page prints as one full A4 sheet, all the same size whatever is written on it, keeping its look: paper, colours, corners, washi tape, stickers, drawings and all your photos.

## Cloud sync (optional)

Sign in with an emailed code to keep your journal, photos and progress in your own private account, use it on all your devices (it still works offline), and share a read-only link to any recipe. The built-in recipes, cover themes, festival dates, swaps and lessons also live in database tables, so they can be changed without touching code. It's off until the backend is set up: [BACKEND.md](BACKEND.md) explains the design, the security model and the 15-minute setup.

## How it works

Plain HTML, CSS and JavaScript, with no framework and no build step:

- `js/data.js`: the built-in recipes, lessons and reference data.
- `js/store.js`: saved state, photo storage and recipe text parsing.
- `js/art.js`: the watercolour illustrations, drawn as inline SVG.
- `js/app.js`: the pages.
- `js/config.js`, `js/cloud.js`, `js/sync.js`, `js/account.js`: the optional cloud backend (accounts, sync, share links). See [BACKEND.md](BACKEND.md).
- `supabase/`: the database setup for that backend; `tests/`: its security tests (`npm test`).
- `css/style.css`: the styles.

Progress and recipes are stored in `localStorage`; photos are stored in IndexedDB. With the cloud backend switched on, they also sync to your own private Supabase account, so the same journal opens on your phone and laptop. The handwriting fonts come from Google Fonts. Without internet, the browser's own script fonts are used instead.

Run it locally by opening `index.html` in a browser.
