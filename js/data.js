/* =========================================================
   Built-in recipes, lessons and kitchen reference data
   ========================================================= */
/* ================= DATA ================= */
const RECIPES=[
 {id:'pancakes',cuisine:'American',tagline:'Soft, golden and simply delicious ♡',art:'pancakes',name:'Fluffy Pancakes',emoji:'🥞',bg:'#fde7c8',cat:'Breakfast',diff:'Easy',time:25,serves:4,
  skills:['Folding batter','Heat control'],desc:'Tall, tender pancakes — learn why lumpy batter is a good thing.',
  ing:[[200,'g','plain flour'],[2,'tsp','baking powder'],[1,'tbsp','sugar'],[0.5,'tsp','salt'],[300,'ml','milk'],[1,'','egg'],[30,'g','butter, melted']],
  steps:[
   {t:'Whisk the flour, baking powder, sugar and salt together in a large bowl.',w:'Mixing dry ingredients first spreads the baking powder evenly, so every pancake rises the same.'},
   {t:'In a jug, whisk the milk, egg and melted butter.',w:'Let the butter cool slightly first, or it will scramble the egg.'},
   {t:'Pour the wet into the dry and fold gently until just combined — a few lumps are fine.',w:'Over-mixing develops gluten, which makes pancakes chewy and flat. Lumps disappear when cooking.'},
   {t:'Rest the batter for 5 minutes while the pan heats on medium.',timer:300,w:'Resting lets the flour hydrate and the baking powder start making bubbles.'},
   {t:'Add a little butter and pour ¼ cup of batter per pancake. Cook until bubbles pop on top, about 2 minutes.',timer:120,w:'Popping bubbles that stay open mean the bottom is set and ready to flip.'},
   {t:'Flip once and cook 1 more minute until golden. Serve warm.',timer:60,w:'Flip only once — pressing or flipping repeatedly knocks out the air.'}]},
 {id:'pasta',cuisine:'Italian',tagline:'Silky sauce that hugs every strand',art:'pasta',name:'Classic Tomato Pasta',emoji:'🍝',bg:'#fbd3c9',cat:'Mains',diff:'Easy',time:30,serves:4,
  skills:['Seasoning pasta water','Emulsifying sauce'],desc:'A silky tomato sauce that clings to every strand — thanks to pasta water.',
  ing:[[400,'g','spaghetti'],[3,'tbsp','olive oil'],[3,'','garlic cloves, sliced'],[800,'g','canned tomatoes'],[1,'tsp','salt'],[0.5,'tsp','chilli flakes'],[1,'handful','fresh basil'],[40,'g','parmesan, grated']],
  steps:[
   {t:'Bring a large pot of water to the boil and salt it generously.',w:'Pasta water should taste like mild sea water — it is the only chance to season the pasta itself.'},
   {t:'Warm the olive oil over low heat and gently cook the garlic until pale golden.',timer:120,w:'Low heat infuses the oil. Brown garlic turns bitter in seconds.'},
   {t:'Add chilli flakes and the tomatoes, crushing them with a spoon. Simmer 15 minutes.',timer:900,w:'Simmering evaporates water and concentrates the flavour.'},
   {t:'Cook the spaghetti 1 minute less than the packet says. Save a mug of pasta water.',timer:540,w:'The pasta finishes cooking in the sauce and absorbs its flavour.'},
   {t:'Toss the pasta into the sauce with a splash of pasta water over high heat for 1 minute.',timer:60,w:'Starch in the water binds oil and tomato into a glossy sauce — this is emulsification.'},
   {t:'Off the heat, stir in basil and parmesan. Taste and adjust salt.',w:'Cheese added off the heat melts smoothly instead of clumping.'}]},
 {id:'stirfry',cuisine:'Chinese',tagline:'Smoky, crunchy & ready in a flash',art:'wok',name:'Chicken & Veg Stir-Fry',emoji:'🥘',bg:'#d6ecd2',cat:'Mains',diff:'Medium',time:25,serves:2,
  skills:['Knife skills','High-heat cooking'],desc:'Fast, smoky and crunchy — master prep-first cooking.',
  ing:[[300,'g','chicken breast'],[1,'','red pepper'],[1,'','broccoli head'],[2,'','spring onions'],[1,'tbsp','ginger, grated'],[2,'','garlic cloves'],[3,'tbsp','soy sauce'],[1,'tbsp','honey'],[1,'tsp','cornflour'],[2,'tbsp','vegetable oil']],
  steps:[
   {t:'Slice the chicken into thin strips, cutting across the grain.',w:'Cutting across the grain shortens the muscle fibres, making each bite tender.'},
   {t:'Cut the pepper into strips and broccoli into small florets of the same size.',w:'Same-size pieces cook at the same speed.'},
   {t:'Mix soy sauce, honey, cornflour and 3 tbsp water in a small bowl.',w:'Cornflour thickens the sauce so it coats instead of pooling.'},
   {t:'Heat the wok until smoking, add oil and stir-fry the chicken until cooked through.',timer:240,w:'A very hot pan sears instead of steaming. Cook in batches if the pan is crowded.'},
   {t:'Remove chicken. Stir-fry the vegetables with ginger and garlic.',timer:180,w:'Vegetables should stay bright and crunchy.'},
   {t:'Return the chicken, pour in the sauce and toss until glossy. Top with spring onions.',timer:60,w:'The sauce thickens within a minute once it bubbles.'}]},
 {id:'omelette',cuisine:'French',tagline:'Pale, creamy and oh-so French',art:'omelette',name:'Perfect French Omelette',emoji:'🍳',bg:'#fff1b8',cat:'Breakfast',diff:'Medium',time:10,serves:1,
  skills:['Egg cookery','Pan control'],desc:'Soft, pale and creamy — the classic chef test.',
  ing:[[3,'','eggs'],[1,'pinch','salt'],[15,'g','butter'],[1,'tbsp','chives, chopped']],
  steps:[
   {t:'Beat the eggs with the salt until completely smooth, no streaks of white.',w:'Salting early helps proteins stay tender.'},
   {t:'Melt the butter in a non-stick pan over medium heat until foaming but not brown.',w:'Brown butter = too hot; the omelette should stay pale.'},
   {t:'Add eggs and stir quickly with a spatula while shaking the pan, for about 30 seconds.',timer:30,w:'Small curds form, giving a creamy texture.'},
   {t:'When almost set but still glossy, stop stirring and let the bottom set for 10 seconds.',timer:10,w:'The top should look slightly wet — it keeps cooking off the heat.'},
   {t:'Tilt the pan, roll the omelette into thirds and slide onto a plate. Add chives.',w:'Rub with a little butter for a shine.'}]},
 {id:'cookies',cuisine:'American',tagline:'Crisp edges, gooey middles',art:'cookies',name:'Chewy Chocolate Chip Cookies',emoji:'🍪',bg:'#ecd8c4',cat:'Baking',diff:'Easy',time:35,serves:16,
  skills:['Creaming','Measuring by weight'],desc:'Crisp edges, gooey centre — learn how sugar controls texture.',
  ing:[[115,'g','butter, softened'],[100,'g','brown sugar'],[50,'g','white sugar'],[1,'','egg'],[1,'tsp','vanilla extract'],[180,'g','plain flour'],[0.5,'tsp','baking soda'],[0.5,'tsp','salt'],[150,'g','chocolate chips']],
  steps:[
   {t:'Preheat the oven to 180 °C / 350 °F and line two trays.',w:'An oven needs 10–15 minutes to reach temperature evenly.'},
   {t:'Beat the butter and both sugars until pale and fluffy.',timer:180,w:'Creaming traps air. Brown sugar holds moisture → chewiness.'},
   {t:'Beat in the egg and vanilla.',w:'Room-temperature eggs mix in smoothly without curdling.'},
   {t:'Fold in flour, baking soda and salt, then the chocolate chips.',w:'Stop mixing as soon as no flour is visible.'},
   {t:'Scoop into balls, leaving space between them. Bake 10–11 minutes.',timer:630,w:'Take them out while the centres look underdone — they set as they cool.'},
   {t:'Cool on the tray for 5 minutes before moving.',timer:300,w:'Hot cookies are fragile; resting firms them up.'}]},
 {id:'curry',cuisine:'Indian',tagline:'A warm hug in a bowl',art:'curry',name:'Chickpea & Spinach Curry',emoji:'🍛',bg:'#fcdca0',cat:'Mains',diff:'Medium',time:40,serves:4,
  skills:['Blooming spices','Building flavour'],desc:'Rich, warming and vegan — learn to build layers of flavour.',
  ing:[[2,'tbsp','oil'],[1,'','onion, diced'],[3,'','garlic cloves'],[1,'tbsp','ginger, grated'],[2,'tsp','curry powder'],[1,'tsp','cumin'],[1,'tsp','turmeric'],[400,'g','canned tomatoes'],[400,'ml','coconut milk'],[800,'g','chickpeas, drained'],[100,'g','spinach'],[1,'','lime']],
  steps:[
   {t:'Cook the onion in oil over medium heat until soft and golden.',timer:480,w:'Slowly cooked onions release sugars — the sweet base of the curry.'},
   {t:'Add garlic and ginger for 1 minute.',timer:60,w:'They burn faster than onions, so they go in later.'},
   {t:'Add all the spices and stir for 30 seconds until fragrant.',timer:30,w:'"Blooming" spices in oil releases flavours that water cannot.'},
   {t:'Add tomatoes, coconut milk and chickpeas. Simmer 15 minutes.',timer:900,w:'Simmering lets the chickpeas absorb the sauce.'},
   {t:'Stir in spinach until wilted, then squeeze in lime juice and taste for salt.',w:'Acid at the end brightens all the flavours.'}]},
 {id:'guac',cuisine:'Mexican',tagline:'Chunky, zesty & made for sharing',art:'guac',name:'Fresh Guacamole',emoji:'🥑',bg:'#d4eebc',cat:'Snacks',diff:'Easy',time:10,serves:4,
  skills:['Balancing acid & salt','Knife skills'],desc:'Chunky, zesty, ready in 10 minutes.',
  ing:[[3,'','ripe avocados'],[1,'','lime'],[0.5,'','red onion, finely diced'],[1,'','tomato, diced'],[1,'handful','coriander'],[0.5,'tsp','salt'],[1,'','chilli (optional)']],
  steps:[
   {t:'Halve the avocados, remove the stones and scoop into a bowl.',w:'A ripe avocado yields slightly when pressed gently.'},
   {t:'Mash with a fork, leaving some chunks.',w:'Texture makes guacamole more interesting than a smooth purée.'},
   {t:'Stir in lime juice and salt, then taste.',w:'Lime stops browning and salt makes flavours pop. Adjust both until it tastes bright.'},
   {t:'Fold in onion, tomato, chilli and coriander. Serve right away.',w:'Press cling film directly onto the surface if storing.'}]},
 {id:'bread',cuisine:'Home baking',tagline:'Your very first loaf',art:'bread',name:'Simple Homemade Bread',emoji:'🍞',bg:'#f1dcb8',cat:'Baking',diff:'Hard',time:180,serves:10,
  skills:['Kneading','Proofing yeast dough'],desc:'Your first loaf — learn kneading, proving and the windowpane test.',
  ing:[[500,'g','strong bread flour'],[7,'g','instant yeast'],[10,'g','salt'],[320,'ml','warm water'],[2,'tbsp','olive oil']],
  steps:[
   {t:'Mix flour, yeast and salt in a bowl (keep salt and yeast on opposite sides).',w:'Direct contact with lots of salt can slow down yeast.'},
   {t:'Add warm water and oil, mix into a shaggy dough.',w:'Water should feel just warm — too hot kills the yeast.'},
   {t:'Knead on a clean surface for 10 minutes until smooth and stretchy.',timer:600,w:'Kneading builds gluten. Windowpane test: stretch a piece thin — if light shines through without tearing, it’s ready.'},
   {t:'Place in an oiled bowl, cover, and let rise until doubled.',timer:3600,w:'Yeast eats sugars and releases gas, which the gluten traps like balloons.'},
   {t:'Knock back, shape into a loaf and place in a tin. Prove 45 minutes.',timer:2700,w:'Poke test: a gentle poke should spring back slowly.'},
   {t:'Bake at 220 °C / 425 °F for 30 minutes until deep golden.',timer:1800,w:'Tap the base — a hollow sound means it is baked through.'},
   {t:'Cool on a rack for at least 30 minutes before slicing.',timer:1800,w:'The inside is still cooking; slicing early makes it gummy.'}]},
 {id:'banana',cuisine:'Home baking',tagline:'For the spottiest bananas',art:'bananabread',name:'One-Bowl Banana Bread',emoji:'🍌',bg:'#fff0a8',cat:'Baking',diff:'Easy',time:70,serves:8,
  skills:['Muffin method','Testing doneness'],desc:'Use up spotty bananas — the riper the better.',
  ing:[[3,'','very ripe bananas'],[75,'g','butter, melted'],[100,'g','brown sugar'],[1,'','egg'],[1,'tsp','vanilla'],[1,'tsp','baking soda'],[1,'pinch','salt'],[190,'g','plain flour']],
  steps:[
   {t:'Preheat oven to 175 °C / 350 °F and line a loaf tin.',w:'Lining stops the sugary loaf from sticking.'},
   {t:'Mash the bananas in a bowl, then stir in the melted butter.',w:'Black-spotted bananas have more sugar and flavour.'},
   {t:'Mix in sugar, egg, vanilla, baking soda and salt.',w:'Baking soda reacts with the acidic bananas to lift the loaf.'},
   {t:'Fold in the flour until just combined. Pour into the tin.',w:'This is the "muffin method": wet + dry, mixed minimally.'},
   {t:'Bake for 55–60 minutes.',timer:3300,w:'A skewer inserted in the middle should come out with a few moist crumbs, not wet batter.'},
   {t:'Cool in the tin for 10 minutes, then on a rack.',timer:600,w:'It slices more cleanly when cool.'}]},
 /* ---------- India ---------- */
 {id:'dal',cuisine:'Indian',tagline:'Golden lentils with a sizzling tadka',art:'dal',name:'Dal Tadka',emoji:'🍲',bg:'#fde3a0',cat:'Mains',diff:'Easy',time:40,serves:4,
  skills:['Tempering spices (tadka)','Simmering pulses'],desc:'Creamy yellow lentils finished with spices bloomed in hot ghee — the heart of Indian home cooking.',
  ing:[[200,'g','toor or red lentils, rinsed'],[800,'ml','water'],[0.5,'tsp','turmeric'],[1,'tsp','salt'],[2,'tbsp','ghee'],[1,'tsp','cumin seeds'],[1,'tsp','mustard seeds'],[3,'','garlic cloves, sliced'],[1,'','onion, finely chopped'],[1,'','tomato, chopped'],[2,'','dried red chillies'],[1,'handful','fresh coriander']],
  steps:[
   {t:'Rinse the lentils until the water runs clear, then simmer with the water and turmeric until soft and breaking apart.',timer:1500,w:'Rinsing removes surface starch that makes foam; turmeric adds colour and an earthy note.'},
   {t:'Whisk the cooked lentils to a creamy texture and season with salt.',w:'Whisking breaks some lentils down so the dal thickens itself — no cream needed.'},
   {t:'In a small pan, heat the ghee until shimmering. Add cumin and mustard seeds and wait for them to crackle.',timer:30,w:'Hot fat pulls the flavour out of whole spices. When mustard seeds pop, they are ready.'},
   {t:'Add garlic and dried chillies, then the onion. Fry until golden, then add the tomato and cook until soft.',timer:480,w:'Golden onions add sweetness; tomato brings the acid that balances the lentils.'},
   {t:'Pour the sizzling tadka over the dal, stir, and finish with coriander.',w:'Adding the tadka last keeps the spice aroma fresh and bright.'}]},
 {id:'biryani',cuisine:'Indian',tagline:'Fragrant layers of rice and spice',art:'biryani',name:'Vegetable Biryani',emoji:'🍛',bg:'#fbd79a',cat:'Mains',diff:'Hard',time:75,serves:4,
  skills:['Par-boiling rice','Layering & steaming (dum)'],desc:'Long-grain basmati layered with spiced vegetables, saffron milk and crispy onions, then steamed sealed.',
  ing:[[300,'g','basmati rice'],[2,'','onions, thinly sliced'],[3,'tbsp','ghee or oil'],[300,'g','mixed vegetables (carrot, peas, beans, potato)'],[150,'g','plain yoghurt'],[2,'tbsp','biryani masala'],[1,'tbsp','ginger-garlic paste'],[4,'','green cardamom pods'],[4,'','cloves'],[1,'','cinnamon stick'],[1,'pinch','saffron in 3 tbsp warm milk'],[1,'handful','mint & coriander'],[1,'tsp','salt']],
  steps:[
   {t:'Soak the rice in cold water for 30 minutes.',timer:1800,w:'Soaked grains cook evenly and stretch long instead of breaking.'},
   {t:'Fry the onions in the ghee until deep golden and crisp. Lift out half for the top.',timer:720,w:'These "birista" onions give biryani its sweet, toasty depth.'},
   {t:'Add ginger-garlic paste, vegetables, masala and salt to the pan, then stir in the yoghurt. Cook until the vegetables are just tender.',timer:600,w:'Yoghurt tenderises and makes a thick base that will steam the rice from below.'},
   {t:'Boil the rice in salted water with the whole spices until about 70% cooked, then drain.',timer:300,w:'The rice finishes in the steam, so it must still have a bite now.'},
   {t:'Layer the rice over the vegetables. Top with saffron milk, herbs and the crispy onions.',w:'Layering lets each part keep its own flavour while sharing the aroma.'},
   {t:'Cover tightly (foil under the lid) and cook on the lowest heat.',timer:1200,w:'This is "dum" — sealed steam cooking that finishes the rice and marries the layers.'},
   {t:'Rest 5 minutes, then fluff gently from the side with a fork.',timer:300,w:'Resting firms the grains so they stay separate when served.'}]},
 {id:'samosa',cuisine:'Indian',tagline:'Crisp little parcels of spiced potato',art:'samosa',name:'Potato & Pea Samosas',emoji:'🥟',bg:'#f6d9a8',cat:'Snacks',diff:'Medium',time:70,serves:12,
  skills:['Making a short pastry','Shaping cones','Deep frying'],desc:'Flaky, blistered pastry filled with cumin-spiced potato and peas.',
  ing:[[250,'g','plain flour'],[0.5,'tsp','ajwain (carom) seeds'],[4,'tbsp','oil, plus more for frying'],[100,'ml','cold water'],[3,'','potatoes, boiled & crumbled'],[100,'g','peas'],[1,'tsp','cumin seeds'],[1,'tsp','garam masala'],[1,'tsp','amchur (dry mango) or lemon juice'],[1,'','green chilli, chopped'],[1,'tsp','salt']],
  steps:[
   {t:'Rub the oil into the flour, ajwain and a pinch of salt until it holds together when squeezed. Add water a little at a time to make a stiff dough.',w:'Fat coats the flour so less gluten forms — that gives the crisp, blistered crust.'},
   {t:'Cover and rest the dough.',timer:1800,w:'Resting relaxes the dough so it rolls thin without shrinking.'},
   {t:'Fry the cumin seeds in a little oil, add chilli, potatoes, peas and spices. Cool completely.',w:'A hot filling makes the pastry soggy and hard to seal.'},
   {t:'Roll a ball into an oval, cut in half. Fold each half into a cone, sealing with water, fill and pinch shut.',w:'A tight seal stops oil getting in and the filling falling out.'},
   {t:'Fry in oil that is only warm (about 150 °C) until pale gold, then turn up the heat to finish.',timer:720,w:'Starting low cooks the pastry through and makes those little blisters; high heat at the end crisps it.'}]},
 {id:'naan',cuisine:'Indian',tagline:'Pillowy, charred and buttery',art:'naan',name:'Garlic Butter Naan',emoji:'🫓',bg:'#f2dfb9',cat:'Baking',diff:'Medium',time:120,serves:6,
  skills:['Yeasted dough','High-heat cooking'],desc:'Soft, bubbly naan made in a hot pan — no tandoor needed.',
  ing:[[300,'g','plain flour'],[1,'tsp','instant yeast'],[1,'tsp','sugar'],[1,'tsp','salt'],[120,'g','plain yoghurt'],[100,'ml','warm water'],[2,'tbsp','oil'],[40,'g','butter, melted'],[3,'','garlic cloves, grated'],[1,'handful','coriander, chopped']],
  steps:[
   {t:'Mix flour, yeast, sugar and salt. Add yoghurt, water and oil; knead into a soft, slightly sticky dough.',timer:300,w:'Yoghurt makes the naan tender and adds a gentle tang.'},
   {t:'Cover and leave somewhere warm until doubled.',timer:3600,w:'Yeast makes gas that will puff into big bubbles in the hot pan.'},
   {t:'Divide into 6 balls and stretch each into a teardrop about 5 mm thick.',w:'Stretching (not pressing flat) keeps some air in the dough.'},
   {t:'Cook in a very hot dry pan until bubbles form, then flip and cook until spotted.',timer:120,w:'Strong heat makes steam fast — that\'s what puffs naan.'},
   {t:'Brush with the garlic butter and sprinkle with coriander.',w:'Brush while hot so the butter soaks in.'}]},
 {id:'chai',cuisine:'Indian',tagline:'Spiced, milky and soul-warming',art:'chai',name:'Masala Chai',emoji:'☕',bg:'#ecd2b2',cat:'Drinks',diff:'Easy',time:10,serves:2,
  skills:['Infusing spices','Simmering milk'],desc:'Black tea simmered with milk, ginger and warm spices, the way it\'s made at every chai stall.',
  ing:[[250,'ml','water'],[250,'ml','milk'],[2,'tsp','loose black tea (Assam)'],[3,'','cardamom pods, crushed'],[2,'','cloves'],[1,'','small cinnamon stick'],[2,'cm','ginger, crushed'],[2,'tsp','sugar']],
  steps:[
   {t:'Bring the water to a boil with the crushed spices and ginger.',timer:180,w:'Spices release flavour best in water first; crushing opens the pods.'},
   {t:'Add the tea and simmer.',timer:60,w:'Strong tea is needed because the milk will soften it.'},
   {t:'Add the milk and sugar and bring back to a rolling boil, letting it rise twice.',timer:180,w:'Boiling the milk with the tea gives chai its rich, rounded taste.'},
   {t:'Strain into cups and serve hot.',w:'Pour from a height for a little froth, just like chai wallahs do.'}]},
 {id:'gulabjamun',cuisine:'Indian',tagline:'Soft milk dumplings in rose syrup',art:'gulabjamun',name:'Gulab Jamun',emoji:'🍯',bg:'#f7c9a8',cat:'Desserts',diff:'Medium',time:50,serves:16,
  skills:['Making sugar syrup','Low-heat frying'],desc:'Tender fried dough balls soaked in cardamom and rose syrup.',
  ing:[[100,'g','milk powder'],[30,'g','plain flour'],[0.25,'tsp','baking soda'],[1,'tbsp','ghee'],[60,'ml','milk (approx.)'],[300,'g','sugar'],[300,'ml','water'],[4,'','cardamom pods, crushed'],[1,'tsp','rose water'],[null,'','oil for frying']],
  steps:[
   {t:'Simmer the sugar, water and cardamom for 5 minutes until slightly sticky. Add rose water and keep warm.',timer:300,w:'A light syrup soaks in; a thick one would leave the centres dry.'},
   {t:'Mix milk powder, flour and baking soda. Rub in the ghee, then add milk to make a very soft, smooth dough. Don\'t knead.',w:'Overworking makes them hard. The dough should feel like soft play-dough.'},
   {t:'Roll into small crack-free balls.',w:'Cracks split open while frying.'},
   {t:'Fry on low heat, turning gently, until deep brown all over.',timer:480,w:'Low heat cooks the centre before the outside darkens.'},
   {t:'Drop the hot jamuns into the warm syrup and soak.',timer:1800,w:'Hot into warm lets them drink up syrup and swell to double.'}]},
 {id:'dosa',cuisine:'Indian',tagline:'Paper-thin, crispy and golden',art:'dosa',name:'Masala Dosa',emoji:'🫓',bg:'#f9e2a8',cat:'Breakfast',diff:'Hard',time:60,serves:6,
  skills:['Fermenting batter','Spreading thin crêpes'],desc:'A crisp fermented rice-and-lentil crêpe wrapped around spiced potato. Start the batter the day before.',
  ing:[[300,'g','idli or long-grain rice'],[100,'g','urad dal (split black gram)'],[0.5,'tsp','fenugreek seeds'],[1,'tsp','salt'],[4,'','potatoes, boiled'],[1,'','onion, sliced'],[1,'tsp','mustard seeds'],[1,'sprig','curry leaves'],[0.5,'tsp','turmeric'],[null,'','oil or ghee']],
  steps:[
   {t:'Soak the rice, and separately the dal with fenugreek, for 6 hours. Grind each smooth, mix with salt, and leave to ferment overnight.',w:'Fermentation adds the gentle sourness and the bubbles that make dosa light and crisp.'},
   {t:'For the filling, crackle mustard seeds and curry leaves in oil, add onion and turmeric, then the crumbled potato.',timer:480,w:'Turmeric gives the classic yellow; curry leaves give the aroma.'},
   {t:'Heat a flat pan, wipe with oil, and pour a ladle of batter in the middle. Spread outwards in a spiral with the back of the ladle.',w:'Medium-hot pan: too hot and the batter sets before it spreads; too cool and it sticks.'},
   {t:'Drizzle a little ghee around the edge and cook until golden and crisp underneath.',timer:120,w:'Dosa is cooked on one side only — the top steams dry.'},
   {t:'Spoon filling in a line, fold over and serve with chutney and sambar.',w:'Fill just before serving so it stays crisp.'}]},
 /* ---------- Sri Lanka ---------- */
 {id:'hoppers',cuisine:'Sri Lankan',tagline:'Lacy edges, soft middles',art:'hoppers',name:'Egg Hoppers (Appa)',emoji:'🥚',bg:'#fbe6b0',cat:'Breakfast',diff:'Hard',time:45,serves:6,
  skills:['Fermented batter','Swirling a hopper pan'],desc:'Bowl-shaped coconut-rice pancakes with crisp lacy edges and an egg cooked in the centre.',
  ing:[[250,'g','rice flour'],[1,'tsp','instant yeast'],[1,'tbsp','sugar'],[400,'ml','coconut milk'],[100,'ml','warm water'],[0.5,'tsp','salt'],[6,'','eggs'],[null,'','oil for the pan']],
  steps:[
   {t:'Mix rice flour, yeast, sugar and warm water to a thick paste. Cover and leave to rise.',timer:7200,w:'Yeast (traditionally toddy) ferments the batter for flavour and a spongy centre.'},
   {t:'Whisk in the coconut milk and salt until the batter is like pouring cream.',w:'Thin batter is what clings to the sides and goes lacy.'},
   {t:'Heat a hopper pan (or small deep wok) and wipe with oil. Pour in a ladle of batter and swirl to coat the sides.',w:'One quick swirl — the batter on the sides should be very thin.'},
   {t:'Crack an egg into the centre, cover and cook until the edges are golden and lift away.',timer:180,w:'The lid traps steam to cook the egg and the soft middle.'},
   {t:'Ease out and serve straight away with pol sambol or lunu miris.',w:'Hoppers lose their crunch fast, so eat them hot!'}]},
 {id:'kottu',cuisine:'Sri Lankan',tagline:'Clang-clang street food favourite',art:'kottu',name:'Chicken Kottu Roti',emoji:'🍳',bg:'#f6d3a6',cat:'Mains',diff:'Medium',time:35,serves:3,
  skills:['Chopping & tossing','High-heat stir-frying'],desc:'Chopped flatbread stir-fried with vegetables, egg, chicken and curry gravy — the sound of Sri Lankan nights.',
  ing:[[4,'','godamba roti or paratha, cut into strips'],[250,'g','cooked chicken curry, shredded (with gravy)'],[2,'','eggs'],[1,'','leek, thinly sliced'],[1,'','carrot, julienned'],[0.5,'','cabbage, shredded'],[1,'','onion, sliced'],[2,'','green chillies'],[1,'sprig','curry leaves'],[2,'tbsp','oil'],[1,'tsp','salt']],
  steps:[
   {t:'Heat the oil in a large wok or flat griddle. Fry the onion, chillies and curry leaves until fragrant.',timer:120,w:'Curry leaves crackle in hot oil and perfume the whole dish.'},
   {t:'Add leek, carrot and cabbage and toss on high heat until just softened.',timer:180,w:'Vegetables should keep some crunch against the soft roti.'},
   {t:'Push to the side, scramble the eggs, then mix everything together.',w:'Scrambling separately keeps the egg in nice soft pieces.'},
   {t:'Add the chicken, gravy and roti strips. Chop and toss with two spatulas until everything is coated and hot.',timer:240,w:'Chopping in the pan breaks the roti so it soaks up the gravy — that\'s the famous kottu clatter.'},
   {t:'Taste, season and serve with extra curry gravy on the side.',w:'Extra gravy keeps kottu juicy.'}]},
 {id:'polsambol',cuisine:'Sri Lankan',tagline:'Fiery fresh coconut relish',art:'polsambol',name:'Pol Sambol',emoji:'🥥',bg:'#f9d0c0',cat:'Snacks',diff:'Easy',time:10,serves:4,
  skills:['Pounding & mixing','Balancing heat, salt & sour'],desc:'Freshly grated coconut with chilli, onion, lime and salt — Sri Lanka\'s everyday side.',
  ing:[[150,'g','freshly grated coconut (or desiccated, soaked)'],[1,'tsp','chilli flakes'],[1,'tsp','chilli powder'],[1,'','small red onion, finely chopped'],[1,'tsp','Maldive fish flakes (optional)'],[1,'','lime, juiced'],[0.5,'tsp','salt']],
  steps:[
   {t:'Pound the onion, chilli flakes, chilli powder, salt and Maldive fish to a rough paste.',w:'Pounding releases onion juices that carry the chilli through the coconut.'},
   {t:'Add the coconut and rub everything together with your fingers until evenly red.',w:'Rubbing by hand colours every strand evenly.'},
   {t:'Squeeze in the lime juice, taste and adjust salt and sour.',w:'Lime goes in last so the colour stays bright and the taste fresh.'}]},
 {id:'lkcurry',cuisine:'Sri Lankan',tagline:'Roasted spices & creamy coconut',art:'ricecurry',name:'Sri Lankan Chicken Curry',emoji:'🍛',bg:'#f8c9a0',cat:'Mains',diff:'Medium',time:60,serves:4,
  skills:['Roasting curry powder','Cooking with coconut milk'],desc:'A dark, fragrant curry made with roasted curry powder, pandan, curry leaves and coconut milk.',
  ing:[[700,'g','chicken thighs, cut up'],[2,'tbsp','roasted Sri Lankan curry powder'],[1,'tsp','chilli powder'],[0.5,'tsp','turmeric'],[1,'tsp','salt'],[2,'tbsp','oil'],[1,'','onion, chopped'],[1,'tbsp','ginger-garlic paste'],[1,'sprig','curry leaves'],[1,'piece','pandan leaf (rampe)'],[1,'','cinnamon stick'],[1,'','tomato, chopped'],[400,'ml','coconut milk']],
  steps:[
   {t:'Rub the chicken with the curry powder, chilli, turmeric and salt.',timer:900,w:'A short marinade lets the spices cling to the meat.'},
   {t:'Fry the onion, curry leaves, pandan and cinnamon in the oil until golden, then add ginger-garlic paste.',timer:360,w:'Pandan and curry leaves are the signature Sri Lankan aromatics.'},
   {t:'Add the chicken and tomato and cook, stirring, until the chicken is sealed.',timer:300,w:'Searing deepens the flavour of the roasted spices.'},
   {t:'Pour in the coconut milk, cover and simmer gently until tender.',timer:1800,w:'Gentle heat stops the coconut milk splitting.'},
   {t:'Serve with rice, dhal and pol sambol for a full rice & curry.',w:'Rice & curry is about many small dishes together.'}]},
 {id:'watalappan',cuisine:'Sri Lankan',tagline:'Silky jaggery & coconut custard',art:'watalappan',name:'Watalappan',emoji:'🍮',bg:'#e7c19a',cat:'Desserts',diff:'Medium',time:75,serves:6,
  skills:['Steaming custard','Dissolving jaggery'],desc:'A spiced steamed custard made with kithul jaggery and coconut milk, topped with cashews.',
  ing:[[200,'g','kithul jaggery (or palm sugar), grated'],[400,'ml','thick coconut milk'],[5,'','eggs'],[0.5,'tsp','ground cardamom'],[0.25,'tsp','ground nutmeg'],[1,'pinch','salt'],[1,'handful','cashews, chopped']],
  steps:[
   {t:'Melt the jaggery into the coconut milk over low heat, then cool slightly.',timer:300,w:'Jaggery dissolves best when warm; too hot will cook the eggs later.'},
   {t:'Whisk the eggs gently with the spices and salt, then whisk in the coconut mix. Strain.',w:'Gentle whisking avoids bubbles; straining gives a silky custard.'},
   {t:'Pour into cups or a dish, scatter cashews, cover with foil and steam over low heat.',timer:2700,w:'Low steady steam sets the custard without holes.'},
   {t:'Cool, then chill before serving.',timer:3600,w:'It firms up as it chills and the spices settle.'}]},
 {id:'stringhoppers',cuisine:'Sri Lankan',tagline:'Delicate nests of steamed rice noodles',art:'stringhoppers',name:'String Hoppers',emoji:'🍜',bg:'#f4ead2',cat:'Breakfast',diff:'Hard',time:45,serves:4,
  skills:['Hot-water dough','Pressing & steaming'],desc:'Little lacy nests of rice-flour noodles, steamed and served with kiri hodi and sambol.',
  ing:[[250,'g','roasted red or white rice flour'],[0.5,'tsp','salt'],[300,'ml','boiling water (approx.)'],[null,'','oil for the mats']],
  steps:[
   {t:'Mix the flour and salt, then stir in boiling water a little at a time until it makes a soft, smooth dough.',w:'Boiling water partly cooks the rice starch so the dough holds together without gluten.'},
   {t:'Fill the string-hopper press and squeeze circles onto lightly oiled mats.',w:'Small, thin circles cook evenly and stay delicate.'},
   {t:'Stack the mats in a steamer and steam until set.',timer:600,w:'They are ready when they look slightly glossy and lift off easily.'},
   {t:'Serve warm with coconut gravy (kiri hodi) and pol sambol.',w:'Steam them in batches so every plate is warm.'}]},
 /* ---------- Middle East ---------- */
 {id:'hummus',cuisine:'Middle Eastern',tagline:'Ultra-smooth, nutty and lemony',art:'hummus',name:'Silky Hummus',emoji:'🫘',bg:'#f2e2bf',cat:'Snacks',diff:'Easy',time:15,serves:6,
  skills:['Emulsifying','Seasoning with acid'],desc:'The smoothest hummus, thanks to over-cooked chickpeas and ice water.',
  ing:[[400,'g','cooked chickpeas (1 can), drained'],[0.5,'tsp','baking soda'],[80,'g','tahini'],[1,'','lemon, juiced'],[1,'','garlic clove'],[4,'tbsp','ice-cold water'],[0.5,'tsp','salt'],[2,'tbsp','olive oil'],[1,'pinch','paprika or sumac']],
  steps:[
   {t:'Simmer the chickpeas with the baking soda in water until very soft and falling apart. Drain.',timer:1200,w:'Baking soda softens the skins so they blend away — the secret to silky hummus.'},
   {t:'Blend the lemon juice, garlic and salt; leave a minute, then add the tahini and blend.',w:'Lemon mellows raw garlic; the tahini will seize then loosen — that\'s normal.'},
   {t:'Add the warm chickpeas and blend, adding ice water a spoon at a time, until fluffy and smooth.',timer:180,w:'Ice water whips the tahini into a light emulsion.'},
   {t:'Swirl into a bowl and finish with olive oil and paprika. Serve with warm pita.',w:'The olive oil pools in the swirl and adds richness.'}]},
 {id:'falafel',cuisine:'Middle Eastern',tagline:'Crunchy outside, green inside',art:'falafel',name:'Herby Falafel',emoji:'🧆',bg:'#dcecc0',cat:'Snacks',diff:'Medium',time:40,serves:4,
  skills:['Using soaked (not cooked) pulses','Shallow frying'],desc:'Crisp herb-packed falafel made the traditional way — from soaked dried chickpeas.',
  ing:[[250,'g','dried chickpeas, soaked overnight'],[1,'','small onion'],[3,'','garlic cloves'],[1,'bunch','parsley'],[1,'bunch','coriander'],[1,'tsp','ground cumin'],[1,'tsp','ground coriander'],[1,'tsp','salt'],[0.5,'tsp','baking powder'],[1,'tbsp','sesame seeds'],[null,'','oil for frying']],
  steps:[
   {t:'Drain the soaked chickpeas well and pat dry.',w:'Never use canned chickpeas — they\'re too wet and falafel will fall apart.'},
   {t:'Pulse with onion, garlic, herbs, spices and salt until it looks like coarse sand.',w:'Pulse, don\'t purée: a slightly rough mix gives crunch.'},
   {t:'Chill the mixture, then stir in the baking powder.',timer:1800,w:'Chilling firms it up; baking powder makes the inside light.'},
   {t:'Shape into small patties, sprinkle with sesame and fry at about 175 °C until deep golden.',timer:240,w:'Oil that\'s too cool makes greasy falafel; too hot burns the outside.'},
   {t:'Drain on paper and serve in pita with tahini sauce and salad.',w:'Eat hot — the crunch is the best part.'}]},
 {id:'shawarma',cuisine:'Middle Eastern',tagline:'Spiced, juicy and wrapped up warm',art:'shawarma',name:'Chicken Shawarma Wraps',emoji:'🌯',bg:'#f6d6a8',cat:'Mains',diff:'Easy',time:40,serves:4,
  skills:['Marinating','Pan-searing'],desc:'Spice-marinated chicken seared until charred, wrapped with garlic sauce, pickles and salad.',
  ing:[[600,'g','chicken thighs'],[2,'tbsp','olive oil'],[1,'','lemon, juiced'],[3,'','garlic cloves, grated'],[2,'tsp','shawarma spice (cumin, paprika, cinnamon, allspice)'],[1,'tsp','salt'],[4,'','flatbreads'],[150,'g','garlic yoghurt sauce (toum)'],[1,'handful','pickles, tomato & lettuce']],
  steps:[
   {t:'Toss the chicken with oil, lemon, garlic, spices and salt.',timer:1800,w:'Lemon and salt season deep into the meat; oil carries the spices.'},
   {t:'Cook in a very hot pan without moving until charred, then flip.',timer:480,w:'Leaving it still builds the crispy edges you\'d get on a spit.'},
   {t:'Rest, then slice thinly.',timer:300,w:'Resting keeps the juices in the meat, not on the board.'},
   {t:'Warm the flatbreads, spread with garlic sauce, add chicken, pickles and salad, and roll tightly.',w:'Tuck the bottom in first so nothing escapes!'}]},
 {id:'tabbouleh',cuisine:'Middle Eastern',tagline:'A bright green herb salad',art:'tabbouleh',name:'Tabbouleh',emoji:'🥗',bg:'#d6ebbd',cat:'Snacks',diff:'Easy',time:20,serves:4,
  skills:['Fine herb chopping','Dressing a salad'],desc:'Lebanese parsley salad with a little bulgur, tomato, mint and lemon.',
  ing:[[40,'g','fine bulgur wheat'],[2,'bunches','flat-leaf parsley'],[1,'handful','mint leaves'],[3,'','tomatoes, finely diced'],[3,'','spring onions'],[1,'','lemon, juiced'],[3,'tbsp','olive oil'],[0.5,'tsp','salt']],
  steps:[
   {t:'Rinse the bulgur and soak it in the tomato juices and lemon while you chop.',timer:600,w:'Fine bulgur needs no cooking — it softens in the juices and soaks up flavour.'},
   {t:'Finely chop the parsley and mint with a sharp knife. Dry them well first.',w:'A sharp knife slices cleanly; a blunt one bruises herbs so they go dark and watery.'},
   {t:'Mix everything with the olive oil and salt just before serving.',w:'Salt draws water out, so dress at the last minute to keep it fresh.'}]},
 {id:'kofta',cuisine:'Middle Eastern',tagline:'Smoky grilled skewers',art:'kebab',name:'Kofta Kebabs',emoji:'🍢',bg:'#f6cfb4',cat:'Mains',diff:'Medium',time:35,serves:4,
  skills:['Mixing minced meat','Grilling'],desc:'Juicy spiced lamb (or beef) skewers with onion, parsley and warm spices.',
  ing:[[500,'g','minced lamb or beef'],[1,'','onion, grated & squeezed'],[1,'handful','parsley, chopped'],[2,'','garlic cloves'],[1,'tsp','cumin'],[1,'tsp','paprika'],[0.5,'tsp','cinnamon'],[1,'tsp','salt'],[8,'','skewers (soaked if wooden)']],
  steps:[
   {t:'Mix everything and knead for a couple of minutes until sticky.',timer:120,w:'Kneading binds the meat so the kofta grip the skewer and don\'t crumble.'},
   {t:'Chill the mix, then mould long sausages around the skewers with wet hands.',timer:900,w:'Cold meat holds its shape; wet hands stop sticking.'},
   {t:'Grill or pan-fry on high heat, turning, until browned and cooked through.',timer:600,w:'High heat chars the outside while keeping the middle juicy.'},
   {t:'Serve with flatbread, yoghurt and salad.',w:'A squeeze of lemon at the end brightens the spices.'}]},
 {id:'baklava',cuisine:'Middle Eastern',tagline:'Flaky, nutty and honey-soaked',art:'baklava',name:'Pistachio Baklava',emoji:'🍯',bg:'#f6dfa0',cat:'Desserts',diff:'Hard',time:90,serves:24,
  skills:['Working with filo','Hot-cold syrup soaking'],desc:'Layers of buttery filo and pistachios soaked in honey-lemon syrup.',
  ing:[[400,'g','filo pastry'],[200,'g','butter, melted'],[300,'g','pistachios & walnuts, chopped'],[1,'tsp','cinnamon'],[250,'g','sugar'],[200,'ml','water'],[3,'tbsp','honey'],[1,'tbsp','lemon juice'],[1,'tsp','orange blossom water (optional)']],
  steps:[
   {t:'Make the syrup: simmer sugar, water, honey and lemon for 10 minutes, then cool completely.',timer:600,w:'Cold syrup on hot pastry keeps it crisp instead of soggy.'},
   {t:'Butter a tin and lay 8 sheets of filo, brushing each with butter. Keep the rest covered with a damp towel.',w:'Filo dries out in minutes — the towel keeps it bendy.'},
   {t:'Scatter half the nuts and cinnamon, add 5 buttered sheets, then the rest of the nuts and finish with 8 more sheets.',w:'Butter between every layer is what makes the flaky crunch.'},
   {t:'Cut into diamonds before baking, then bake at 170 °C until deep golden.',timer:2700,w:'Cutting first lets the syrup reach every layer later.'},
   {t:'Pour the cold syrup over the hot baklava and leave for at least 4 hours.',timer:3600,w:'It sizzles as it soaks in — patience gives the best texture.'}]},
 /* ---------- Fast food ---------- */
 {id:'burger',cuisine:'Fast food',tagline:'Crispy-edged, cheesy, perfect',art:'burger',name:'Smash Burgers',emoji:'🍔',bg:'#f9d6a4',cat:'Mains',diff:'Easy',time:25,serves:4,
  skills:['Smashing for crust','Melting cheese'],desc:'Thin patties smashed onto a screaming-hot pan for the crispiest edges.',
  ing:[[500,'g','beef mince (20% fat)'],[1,'tsp','salt'],[0.5,'tsp','pepper'],[4,'slices','cheese'],[4,'','burger buns'],[1,'','onion, thinly sliced'],[null,'','pickles, lettuce, tomato'],[3,'tbsp','burger sauce (mayo, ketchup, mustard, pickle)']],
  steps:[
   {t:'Roll the mince into 8 loose balls. Keep them cold.',w:'Cold fat renders slowly so the burgers stay juicy.'},
   {t:'Toast the buns cut-side down in a hot pan.',timer:60,w:'Toasting stops the bun going soggy from the juices.'},
   {t:'Put two balls in the very hot pan and smash flat hard with a spatula. Season.',w:'Smashing maximises contact with the pan — more browning, more flavour.'},
   {t:'Cook without moving until the edges are deep brown, then scrape up, flip and add cheese.',timer:150,w:'That brown crust is the Maillard reaction at work.'},
   {t:'Cook 30 seconds more, stack two patties and build the burger.',timer:30,w:'Two thin patties = more crust than one thick one.'}]},
 {id:'fries',cuisine:'Fast food',tagline:'Fluffy inside, glass-crisp outside',art:'fries',name:'Double-Cooked Fries',emoji:'🍟',bg:'#fbe7a0',cat:'Snacks',diff:'Medium',time:60,serves:4,
  skills:['Removing starch','Frying twice'],desc:'Restaurant-style chips: soaked, blanched, then fried again for maximum crunch.',
  ing:[[1,'kg','floury potatoes (e.g. Russet, Maris Piper)'],[null,'','oil for frying'],[1,'tsp','sea salt']],
  steps:[
   {t:'Cut the potatoes into 1 cm sticks and soak in cold water.',timer:1800,w:'Soaking washes off surface starch so fries don\'t stick or burn.'},
   {t:'Drain and dry very well on a towel.',w:'Water makes hot oil spit and stops crisping.'},
   {t:'Fry at 150 °C until soft but pale. Lift out and cool.',timer:360,w:'The first fry cooks the inside fluffy.'},
   {t:'Fry again at 190 °C until golden and crisp.',timer:180,w:'The second, hotter fry makes the crunchy shell.'},
   {t:'Drain and salt immediately.',w:'Salt sticks best to fries straight out of the oil.'}]},
 {id:'tacos',cuisine:'Fast food',tagline:'Street-style and full of crunch',art:'taco',name:'Crispy Chicken Tacos',emoji:'🌮',bg:'#fde0a8',cat:'Mains',diff:'Easy',time:30,serves:4,
  skills:['Spice-rubbing','Building balanced toppings'],desc:'Spiced chicken in warm tortillas with crunchy slaw, salsa and lime.',
  ing:[[500,'g','chicken thighs'],[2,'tsp','taco spice (cumin, paprika, oregano, chilli)'],[1,'','lime'],[8,'','small tortillas'],[1,'handful','shredded lettuce or cabbage'],[2,'','tomatoes, diced'],[0.5,'','red onion, diced'],[1,'handful','coriander'],[100,'g','sour cream or yoghurt']],
  steps:[
   {t:'Rub the chicken with spice, salt and half the lime juice.',timer:600,w:'Acid and salt season and tenderise quickly.'},
   {t:'Mix tomato, onion, coriander and the rest of the lime for a quick salsa.',w:'Fresh salsa cuts through the rich, spicy meat.'},
   {t:'Cook the chicken in a hot pan until charred and cooked through, then slice.',timer:600,w:'Charring = smoky flavour.'},
   {t:'Warm the tortillas in a dry pan until soft and spotted.',timer:30,w:'Warm tortillas bend without cracking.'},
   {t:'Fill with lettuce, chicken, salsa and a drizzle of sour cream.',w:'Crunchy, juicy, creamy and sour in every bite.'}]},
 {id:'friedchicken',cuisine:'Fast food',tagline:'Craggy, crunchy & juicy',art:'friedchicken',name:'Crispy Fried Chicken',emoji:'🍗',bg:'#f6d2a0',cat:'Mains',diff:'Medium',time:60,serves:4,
  skills:['Buttermilk brining','Double dredging','Oil temperature'],desc:'Buttermilk-soaked chicken in a spiced, craggy crust.',
  ing:[[8,'','chicken drumsticks & thighs'],[400,'ml','buttermilk'],[2,'tsp','salt'],[200,'g','plain flour'],[50,'g','cornflour'],[1,'tsp','paprika'],[1,'tsp','garlic powder'],[0.5,'tsp','pepper'],[null,'','oil for frying']],
  steps:[
   {t:'Soak the chicken in buttermilk with half the salt in the fridge (at least 2 hours, ideally overnight).',w:'Buttermilk\'s mild acid and salt make the chicken tender and juicy.'},
   {t:'Mix the flour, cornflour, spices and the rest of the salt. Drizzle in 2 tbsp buttermilk and rub to make little clumps.',w:'The clumps become the crunchy crags.'},
   {t:'Dredge each piece, press the coating on, and rest.',timer:600,w:'Resting hydrates the coating so it sticks during frying.'},
   {t:'Fry at 160 °C, turning, until deep golden and 75 °C inside.',timer:900,w:'Moderate oil cooks bone-in pieces through before the crust burns.'},
   {t:'Drain on a rack (not paper).',timer:300,w:'A rack keeps the bottom crisp.'}]},
 {id:'donuts',cuisine:'Fast food',tagline:'Pillowy rings with sprinkles',art:'donut',name:'Glazed Ring Donuts',emoji:'🍩',bg:'#fbd0dc',cat:'Baking',diff:'Hard',time:150,serves:12,
  skills:['Enriched yeasted dough','Frying dough'],desc:'Soft, light yeasted donuts dipped in a pink glaze with sprinkles.',
  ing:[[500,'g','strong white flour'],[7,'g','instant yeast'],[60,'g','sugar'],[1,'tsp','salt'],[250,'ml','warm milk'],[2,'','eggs'],[60,'g','soft butter'],[null,'','oil for frying'],[200,'g','icing sugar'],[3,'tbsp','milk + pink food colouring'],[null,'','sprinkles']],
  steps:[
   {t:'Mix flour, yeast, sugar, salt, milk and eggs; knead until smooth, then knead in the butter.',timer:600,w:'Butter goes in last because fat slows gluten; adding it later gives a stronger, fluffier dough.'},
   {t:'Cover and rise until doubled.',timer:3600,w:'Fermentation adds flavour as well as air.'},
   {t:'Roll 1.5 cm thick, cut rings and let them puff on floured paper.',timer:1800,w:'A second rise makes them light so they float in the oil.'},
   {t:'Fry at 175 °C, about a minute each side.',timer:120,w:'A pale ring around the middle means they were perfectly proofed.'},
   {t:'Cool slightly, dip in the glaze and add sprinkles.',w:'Warm donuts help the glaze set shiny.'}]},
 {id:'milkshake',cuisine:'Fast food',tagline:'Thick, cold and dreamy',art:'milkshake',name:'Strawberry Milkshake',emoji:'🥤',bg:'#fcd3dc',cat:'Drinks',diff:'Easy',time:5,serves:2,
  skills:['Blending ratios'],desc:'A thick diner-style shake with fresh strawberries and vanilla ice cream.',
  ing:[[250,'g','strawberries'],[4,'scoops','vanilla ice cream'],[200,'ml','cold milk'],[1,'tbsp','sugar (optional)'],[null,'','whipped cream to top']],
  steps:[
   {t:'Chill the glasses in the freezer.',timer:300,w:'Cold glasses keep the shake thick for longer.'},
   {t:'Blend the strawberries and sugar first until smooth.',w:'Puréeing the fruit first means you blend less once the ice cream is in.'},
   {t:'Add the ice cream and milk and blend briefly — just until combined.',w:'Over-blending melts the ice cream and makes it thin.'},
   {t:'Pour, top with whipped cream and a strawberry.',w:'Serve with a wide straw!'}]},
 {id:'popcorn',cuisine:'Fast food',tagline:'Movie-night caramel crunch',art:'popcorn',name:'Caramel Popcorn',emoji:'🍿',bg:'#fde9b0',cat:'Snacks',diff:'Easy',time:20,serves:4,
  skills:['Popping on the stove','Making caramel'],desc:'Stove-top popcorn tossed in a quick butter caramel.',
  ing:[[80,'g','popcorn kernels'],[2,'tbsp','oil'],[60,'g','butter'],[100,'g','brown sugar'],[2,'tbsp','golden syrup'],[0.5,'tsp','salt'],[0.25,'tsp','baking soda']],
  steps:[
   {t:'Heat the oil with 3 kernels in a big pan with a lid. When they pop, add the rest and cover.',w:'Test kernels tell you the oil is hot enough for every kernel to pop.'},
   {t:'Shake the pan now and then until the popping slows to 2–3 seconds apart.',timer:180,w:'Shaking stops kernels burning on the bottom.'},
   {t:'Melt butter, sugar, syrup and salt; boil for 2 minutes, then stir in the baking soda.',timer:120,w:'Baking soda makes the caramel foam — that makes it light and crunchy, not tooth-breaking.'},
   {t:'Pour over the popcorn, toss quickly and spread on a tray to cool.',timer:600,w:'It crisps up as it cools.'}]},
 /* ---------- Japan, Korea, Thailand ---------- */
 {id:'maki',cuisine:'Japanese',tagline:'Rolled, sliced and so satisfying',art:'sushi',name:'Homemade Maki Rolls',emoji:'🍣',bg:'#e6efe1',cat:'Mains',diff:'Medium',time:60,serves:4,
  skills:['Seasoning sushi rice','Rolling with a mat'],desc:'Cucumber, avocado and salmon rolls with properly seasoned sushi rice.',
  ing:[[300,'g','sushi rice'],[360,'ml','water'],[3,'tbsp','rice vinegar'],[1,'tbsp','sugar'],[1,'tsp','salt'],[4,'sheets','nori'],[150,'g','sashimi-grade salmon or cooked crab'],[1,'','cucumber, in sticks'],[1,'','avocado, sliced'],[null,'','soy sauce, pickled ginger & wasabi to serve']],
  steps:[
   {t:'Rinse the rice until the water runs clear, then cook it with the water, covered, on low heat.',timer:900,w:'Washing off the starch stops the rice turning gluey.'},
   {t:'Rest the rice off the heat, still covered.',timer:600,w:'Resting lets the grains finish steaming evenly.'},
   {t:'Warm the vinegar, sugar and salt until dissolved, then fold it gently into the rice while fanning it.',w:'Fanning cools the rice fast and gives it a glossy shine.'},
   {t:'Lay a nori sheet shiny side down on a bamboo mat. Spread a thin layer of rice with wet hands, leaving 2 cm bare at the top.',w:'Wet hands stop the rice sticking to you instead of the nori.'},
   {t:'Line up the fillings, then roll away from you, pressing gently. Seal with a dab of water.',w:'Keep fillings modest — overfilled rolls split.'},
   {t:'Slice with a wet, sharp knife into 8 pieces.',w:'Wipe the knife between cuts for clean slices.'}]},
 {id:'mochi',cuisine:'Japanese',tagline:'Soft, stretchy, sweet little clouds',art:'mochi',name:'Strawberry Daifuku Mochi',emoji:'🍡',bg:'#f9dce4',cat:'Desserts',diff:'Medium',time:40,serves:8,
  skills:['Microwaving rice dough','Wrapping'],desc:'Whole strawberries wrapped in sweet bean paste and pillowy mochi.',
  ing:[[150,'g','glutinous rice flour (shiratamako or mochiko)'],[50,'g','sugar'],[180,'ml','water'],[8,'','small strawberries'],[200,'g','sweet red bean paste'],[null,'','cornflour or potato starch for dusting']],
  steps:[
   {t:'Wrap each strawberry in a thin layer of bean paste, leaving the tip showing.',w:'Chilling them for a few minutes makes wrapping easier.'},
   {t:'Mix the rice flour, sugar and water in a microwave-safe bowl. Cover and microwave for 1 minute, stir, then repeat twice more.',timer:60,w:'Stirring between bursts cooks the dough evenly so it turns smooth and stretchy.'},
   {t:'Tip the hot mochi onto a starch-dusted board and divide into 8.',w:'Starch is your best friend — mochi is very sticky!'},
   {t:'Flatten each piece, place a strawberry in the middle and pinch the edges closed.',w:'Work while the mochi is warm; it firms up as it cools.'},
   {t:'Eat the same day.',w:'Mochi hardens in the fridge, so keep them at room temperature.'}]},
 {id:'matcha',cuisine:'Japanese',tagline:'Earthy, creamy and calming',art:'matcha',name:'Iced Matcha Latte',emoji:'🍵',bg:'#e3eed2',cat:'Drinks',diff:'Easy',time:5,serves:1,
  skills:['Whisking matcha'],desc:'Bright green matcha whisked smooth and poured over cold milk.',
  ing:[[1.5,'tsp','matcha powder'],[60,'ml','hot water (about 80 °C)'],[200,'ml','milk'],[1,'tsp','honey or syrup'],[null,'','ice']],
  steps:[
   {t:'Sift the matcha into a bowl.',w:'Sifting removes lumps so the tea whisks smooth.'},
   {t:'Add the water and whisk in a quick zig-zag until frothy.',timer:30,w:'Not boiling water — too hot makes matcha bitter.'},
   {t:'Fill a glass with ice, milk and honey, then pour the matcha on top.',w:'Pour slowly for the pretty green layer.'}]},
 {id:'bibimbap',cuisine:'Korean',tagline:'A rainbow in a bowl',art:'bibimbap',name:'Bibimbap',emoji:'🍚',bg:'#fbe0d2',cat:'Mains',diff:'Medium',time:45,serves:2,
  skills:['Prepping vegetables separately','Frying a crispy egg'],desc:'Rice topped with seasoned vegetables, a fried egg and spicy gochujang sauce — mix it all up!',
  ing:[[300,'g','cooked short-grain rice'],[1,'','carrot, julienned'],[100,'g','spinach'],[100,'g','bean sprouts'],[100,'g','mushrooms, sliced'],[2,'','eggs'],[2,'tbsp','gochujang'],[1,'tbsp','sesame oil'],[1,'tsp','sugar'],[1,'tbsp','soy sauce'],[1,'tsp','sesame seeds']],
  steps:[
   {t:'Mix the gochujang with half the sesame oil, the sugar and a splash of water for the sauce.',w:'The sugar softens the chilli heat.'},
   {t:'Blanch the spinach and sprouts, squeeze dry and season each with a little sesame oil and salt.',timer:60,w:'Seasoning each vegetable separately keeps their flavours distinct.'},
   {t:'Stir-fry the carrot, then the mushrooms with the soy sauce.',timer:240,w:'Keep each one separate so the colours stay bright.'},
   {t:'Fry the eggs in hot oil until the edges are crispy and the yolks runny.',timer:180},
   {t:'Put rice in bowls, arrange the vegetables around, top with the egg, sauce and sesame seeds.',w:'Mix everything together just before eating.'}]},
 {id:'padthai',cuisine:'Thai',tagline:'Sweet, sour, salty and nutty',art:'padthai',name:'Prawn Pad Thai',emoji:'🍜',bg:'#fde4b8',cat:'Mains',diff:'Medium',time:30,serves:2,
  skills:['Soaking rice noodles','Balancing sweet, sour & salty'],desc:'Chewy rice noodles stir-fried with prawns, egg, tamarind and peanuts.',
  ing:[[200,'g','flat rice noodles'],[200,'g','prawns'],[2,'','eggs'],[3,'tbsp','tamarind paste'],[2,'tbsp','fish sauce'],[2,'tbsp','palm or brown sugar'],[2,'','garlic cloves'],[100,'g','bean sprouts'],[3,'','spring onions'],[40,'g','roasted peanuts, chopped'],[1,'','lime'],[2,'tbsp','oil']],
  steps:[
   {t:'Soak the noodles in warm water until bendy but still firm.',timer:900,w:'They finish cooking in the wok, so don\'t soften them fully.'},
   {t:'Mix tamarind, fish sauce and sugar. Taste — it should be sweet, sour and salty.',w:'Adjust now; it\'s hard to fix once it\'s in the wok.'},
   {t:'Stir-fry the garlic and prawns in hot oil until pink. Push aside and scramble the eggs.',timer:120},
   {t:'Add the drained noodles and sauce and toss until the sauce is absorbed.',timer:180,w:'Add a splash of water if the noodles stick.'},
   {t:'Toss in the sprouts and spring onions, then serve with peanuts and lime.',w:'Sprouts go in last to stay crunchy.'}]},
 /* ---------- Europe ---------- */
 {id:'paella',cuisine:'Spanish',tagline:'Saffron rice with a crispy bottom',art:'paella',name:'Seafood Paella',emoji:'🥘',bg:'#fde2a6',cat:'Mains',diff:'Hard',time:60,serves:4,
  skills:['Toasting rice','Making socarrat'],desc:'Saffron rice with prawns, mussels and peas, cooked uncovered for the famous crispy base.',
  ing:[[300,'g','paella rice (bomba)'],[1,'l','hot fish or chicken stock'],[1,'pinch','saffron'],[1,'','onion, diced'],[1,'','red pepper, sliced'],[3,'','garlic cloves'],[1,'tsp','smoked paprika'],[2,'','tomatoes, grated'],[300,'g','prawns'],[300,'g','mussels, cleaned'],[100,'g','peas'],[3,'tbsp','olive oil'],[1,'','lemon']],
  steps:[
   {t:'Soak the saffron in the hot stock.',w:'Steeping draws out its colour and flavour.'},
   {t:'Fry the onion, pepper and garlic in the oil, then add paprika and grated tomato and cook down.',timer:600,w:'This base, the sofrito, is where the flavour comes from.'},
   {t:'Stir in the rice to coat, then pour in the stock and spread the rice evenly. Don\'t stir again!',w:'Stirring releases starch and makes it creamy like risotto — paella should be dry and separate.'},
   {t:'Simmer, then nestle in the prawns, mussels and peas.',timer:900},
   {t:'Turn up the heat for the last minute until it crackles.',timer:60,w:'That crackle is the socarrat — the prized crispy layer on the bottom.'},
   {t:'Rest under a towel, then serve with lemon.',timer:300}]},
 {id:'churros',cuisine:'Spanish',tagline:'Crispy ridges, cinnamon sugar',art:'churros',name:'Churros with Chocolate',emoji:'🍫',bg:'#f6d8b0',cat:'Desserts',diff:'Medium',time:40,serves:4,
  skills:['Choux-style dough','Piping'],desc:'Crisp piped churros rolled in cinnamon sugar with thick dipping chocolate.',
  ing:[[250,'ml','water'],[30,'g','butter'],[1,'tbsp','sugar'],[1,'pinch','salt'],[150,'g','plain flour'],[1,'','egg'],[null,'','oil for frying'],[80,'g','sugar + 2 tsp cinnamon'],[100,'g','dark chocolate'],[150,'ml','milk']],
  steps:[
   {t:'Bring the water, butter, sugar and salt to the boil. Tip in the flour and beat until it forms a ball.',w:'Cooking the flour lets the dough hold its ridged shape.'},
   {t:'Cool for 5 minutes, then beat in the egg until smooth.',timer:300,w:'Too hot and the egg scrambles.'},
   {t:'Pipe 10 cm lengths through a star nozzle into oil at 180 °C, snipping with scissors.',timer:180,w:'The star nozzle makes ridges, which make the crunch.'},
   {t:'Drain, then roll in cinnamon sugar while hot.',w:'Sugar only sticks while they\'re hot.'},
   {t:'Melt the chocolate into the warm milk for dipping.',timer:120}]},
 {id:'crepes',cuisine:'French',tagline:'Thin, lacy and endlessly fillable',art:'crepes',name:'French Crêpes',emoji:'🥞',bg:'#fbe4c0',cat:'Breakfast',diff:'Easy',time:30,serves:4,
  skills:['Resting batter','Swirling a thin layer'],desc:'Delicate crêpes for sweet or savoury fillings — Nutella and strawberries, lemon and sugar…',
  ing:[[125,'g','plain flour'],[2,'','eggs'],[300,'ml','milk'],[1,'pinch','salt'],[1,'tbsp','sugar'],[20,'g','butter, melted'],[null,'','strawberries & chocolate spread to serve']],
  steps:[
   {t:'Whisk flour, salt and sugar, add the eggs, then the milk bit by bit until smooth. Stir in the melted butter.',w:'Adding milk slowly prevents lumps.'},
   {t:'Rest the batter.',timer:1200,w:'Resting relaxes the gluten so crêpes are tender, not rubbery.'},
   {t:'Heat a lightly buttered pan, pour in a small ladle and swirl to coat thinly.',w:'Thin is the goal — tilt the pan quickly.'},
   {t:'Cook until the edges lift and the underside is golden, then flip.',timer:60,w:'The first one is always a practice crêpe!'},
   {t:'Fill and fold into triangles.'}]},
 {id:'tiramisu',cuisine:'Italian',tagline:'A pick-me-up in every spoonful',art:'tiramisu',name:'Classic Tiramisu',emoji:'☕',bg:'#ead6c0',cat:'Desserts',diff:'Medium',time:30,serves:6,
  skills:['Whipping cream','Layering'],desc:'Coffee-soaked ladyfingers layered with mascarpone cream and cocoa. No baking!',
  ing:[[250,'g','mascarpone'],[200,'ml','double cream'],[70,'g','icing sugar'],[1,'tsp','vanilla'],[250,'ml','strong coffee, cooled'],[200,'g','ladyfinger biscuits'],[2,'tbsp','cocoa powder']],
  steps:[
   {t:'Whip the cream with the icing sugar and vanilla to soft peaks, then fold in the mascarpone.',w:'Soft peaks fold in smoothly; stiff peaks go grainy.'},
   {t:'Dip each ladyfinger in coffee for just a second and lay them in a dish.',w:'A quick dip — soaked biscuits turn mushy.'},
   {t:'Spread half the cream, repeat the layers, and smooth the top.'},
   {t:'Chill at least 4 hours, then dust with cocoa.',timer:3600,w:'Chilling sets the layers so they slice neatly.'}]},
 {id:'margherita',cuisine:'Italian',tagline:'Blistered crust, simple and perfect',art:'pizza',name:'Margherita Pizza',emoji:'🍕',bg:'#fbd7c4',cat:'Mains',diff:'Medium',time:120,serves:2,
  skills:['Stretching dough','Very hot oven'],desc:'A soft, chewy dough with tomato, mozzarella and basil, baked as hot as your oven goes.',
  ing:[[250,'g','strong flour'],[1,'tsp','instant yeast'],[1,'tsp','salt'],[160,'ml','warm water'],[1,'tbsp','olive oil'],[150,'g','passata'],[125,'g','mozzarella, torn'],[1,'handful','basil']],
  steps:[
   {t:'Mix flour, yeast, salt, water and oil and knead until smooth.',timer:480},
   {t:'Cover and rise until doubled.',timer:3600},
   {t:'Heat the oven as hot as it goes with a tray inside.',timer:1200,w:'A blazing hot tray mimics a pizza oven and crisps the base.'},
   {t:'Stretch the dough by hand into a round, leaving a thicker edge.',w:'Hands, not a rolling pin, keep the air for a puffy crust.'},
   {t:'Spread thinly with passata, add mozzarella and bake until blistered.',timer:600,w:'Less sauce = crisper pizza.'},
   {t:'Scatter with basil and a drizzle of oil.'}]},
 {id:'greeksalad',cuisine:'Greek',tagline:'Sunshine on a plate',art:'salad',name:'Greek Salad',emoji:'🥗',bg:'#e2efd2',cat:'Snacks',diff:'Easy',time:15,serves:4,
  skills:['Cutting chunky vegetables','Simple dressing'],desc:'Juicy tomatoes, cucumber, olives and a slab of feta with oregano and olive oil.',
  ing:[[4,'','ripe tomatoes, in wedges'],[1,'','cucumber, in chunks'],[1,'','red onion, thinly sliced'],[1,'','green pepper, sliced'],[100,'g','kalamata olives'],[200,'g','feta, in a slab'],[4,'tbsp','olive oil'],[1,'tbsp','red wine vinegar'],[1,'tsp','dried oregano']],
  steps:[
   {t:'Cut the vegetables into big chunks and put them in a wide bowl.',w:'Chunky pieces stay juicy and crunchy.'},
   {t:'Soak the onion slices in cold water for a few minutes.',timer:300,w:'This takes away the harsh raw bite.'},
   {t:'Add the olives, place the feta on top and dress with oil, vinegar, oregano and salt.',w:'No lettuce in a real horiatiki!'}]},
 {id:'waffles',cuisine:'Belgian',tagline:'Crisp squares to catch the syrup',art:'waffles',name:'Crispy Waffles',emoji:'🧇',bg:'#fbe6b6',cat:'Breakfast',diff:'Easy',time:25,serves:4,
  skills:['Folding egg whites'],desc:'Light, crisp waffles thanks to whipped egg whites.',
  ing:[[250,'g','plain flour'],[2,'tsp','baking powder'],[1,'tbsp','sugar'],[1,'pinch','salt'],[2,'','eggs, separated'],[350,'ml','milk'],[80,'g','butter, melted'],[null,'','berries, butter & maple syrup to serve']],
  steps:[
   {t:'Mix the dry ingredients. Whisk the yolks, milk and butter, then stir into the dry.',w:'A few lumps are fine.'},
   {t:'Whisk the whites to stiff peaks and fold in gently.',w:'Whipped whites are what make them light and crispy.'},
   {t:'Cook in a hot greased waffle iron until golden and steam stops.',timer:240,w:'When the steam stops, the moisture is gone and they\'re crisp.'},
   {t:'Serve straight away with berries, butter and syrup.'}]},
 /* ---------- more ---------- */
 {id:'dumplings',cuisine:'Chinese',tagline:'Pleated, pan-fried and juicy',art:'dumplings',name:'Pan-Fried Dumplings',emoji:'🥟',bg:'#f6e8cc',cat:'Snacks',diff:'Medium',time:60,serves:4,
  skills:['Pleating','Fry-steam-fry'],desc:'Pork and cabbage dumplings with crispy golden bottoms and a soy-vinegar dip.',
  ing:[[250,'g','minced pork (or tofu)'],[150,'g','cabbage, finely chopped & salted'],[2,'','spring onions'],[1,'tbsp','grated ginger'],[1,'tbsp','soy sauce'],[1,'tsp','sesame oil'],[24,'','dumpling wrappers'],[2,'tbsp','oil'],[3,'tbsp','soy sauce + 1 tbsp black vinegar for dipping']],
  steps:[
   {t:'Squeeze the salted cabbage dry, then mix with the pork, spring onion, ginger, soy and sesame oil.',w:'Squeezing removes water so the wrappers don\'t go soggy.'},
   {t:'Put a spoonful in each wrapper, wet the edge and fold, pleating one side.',w:'Pleats help the dumpling stand up in the pan.'},
   {t:'Fry in oil until the bottoms are golden.',timer:120},
   {t:'Add 80 ml water, cover and steam.',timer:360,w:'Steam cooks the filling and softens the tops.'},
   {t:'Uncover and fry until the water is gone and the bottoms crisp again.',timer:60}]},
 {id:'lassi',cuisine:'Indian',tagline:'Cool, creamy and tropical',art:'lassi',name:'Mango Lassi',emoji:'🥭',bg:'#fde2a0',cat:'Drinks',diff:'Easy',time:5,serves:2,
  skills:['Blending'],desc:'A thick, refreshing yoghurt drink with ripe mango and a hint of cardamom.',
  ing:[[2,'','ripe mangoes (or 300 g mango pulp)'],[250,'g','plain yoghurt'],[100,'ml','cold milk'],[1,'tbsp','sugar or honey'],[1,'pinch','ground cardamom'],[null,'','ice and chopped pistachios']],
  steps:[
   {t:'Blend everything until smooth and frothy.',timer:30},
   {t:'Taste and adjust the sweetness.',w:'Mangoes vary a lot — some need no sugar at all.'},
   {t:'Pour over ice and top with pistachios.'}]},
 {id:'shakshuka',cuisine:'Middle Eastern',tagline:'Eggs poached in spiced tomato',art:'shakshuka',name:'Shakshuka',emoji:'🍳',bg:'#fbd0c0',cat:'Breakfast',diff:'Easy',time:30,serves:3,
  skills:['Poaching eggs in sauce'],desc:'Eggs gently cooked in a smoky pepper and tomato sauce, with feta and herbs.',
  ing:[[2,'tbsp','olive oil'],[1,'','onion, sliced'],[1,'','red pepper, sliced'],[2,'','garlic cloves'],[1,'tsp','cumin'],[1,'tsp','paprika'],[400,'g','canned tomatoes'],[5,'','eggs'],[50,'g','feta'],[1,'handful','parsley or coriander']],
  steps:[
   {t:'Soften the onion and pepper in the oil, then add garlic and spices.',timer:480,w:'Frying spices briefly in oil wakes them up.'},
   {t:'Add the tomatoes and simmer until thick.',timer:600,w:'A thick sauce holds the eggs in little wells.'},
   {t:'Make wells, crack in the eggs, cover and cook until the whites set.',timer:360,w:'A lid steams the tops of the eggs.'},
   {t:'Crumble over feta and herbs and serve with bread.'}]},
 {id:'avotoast',cuisine:'Café',tagline:'The brunch classic, done right',art:'avotoast',name:'Smashed Avocado Toast',emoji:'🥑',bg:'#e2efc8',cat:'Breakfast',diff:'Easy',time:10,serves:2,
  skills:['Seasoning with acid'],desc:'Thick sourdough topped with lemony smashed avocado, chilli flakes and a soft egg.',
  ing:[[2,'slices','sourdough'],[1,'','ripe avocado'],[0.5,'','lemon, juiced'],[1,'pinch','salt'],[1,'pinch','chilli flakes'],[2,'','eggs (optional)']],
  steps:[
   {t:'Toast the bread until deeply golden.',timer:180,w:'Sturdy toast holds the topping without going soggy.'},
   {t:'Smash the avocado with lemon juice and salt, leaving it chunky.',w:'Lemon adds brightness and stops it turning brown.'},
   {t:'Soft-boil the eggs, cool in cold water and peel.',timer:390},
   {t:'Pile the avocado on the toast and top with egg and chilli flakes.'}]}
];
const LESSONS=[
 {id:'knife',ic:'🔪',t:'Knife Skills',p:['Hold the knife with a "pinch grip": thumb and index on the blade.','Make a "claw" with your other hand — fingertips tucked in.','A sharp knife is safer than a dull one: it does not slip.','Same-size pieces cook evenly.'],
  q:[{q:'Which hand position protects your fingers?',o:['Flat hand','The claw','Pointing fingers'],a:1},{q:'Why is a sharp knife safer?',o:['It is lighter','It slips less','It looks nicer'],a:1}]},
 {id:'heat',ic:'🔥',t:'Heat & Pans',p:['High heat = searing and browning (the Maillard reaction).','Medium heat = sautéing and most everyday cooking.','Low heat = sweating onions, gentle sauces, eggs.','Crowding a pan lowers the temperature → food steams instead of browns.'],
  q:[{q:'Food in a crowded pan tends to…',o:['Brown faster','Steam','Burn'],a:1},{q:'Browning meat is called the…',o:['Maillard reaction','Gluten effect','Emulsion'],a:0}]},
 {id:'measure',ic:'⚖️',t:'Measuring for Baking',p:['Baking is chemistry — accuracy matters more than in cooking.','Weighing (grams) is more accurate than cups.','Spoon flour into a cup and level it; never scoop directly.','Room-temperature butter and eggs mix more evenly.'],
  q:[{q:'Most accurate way to measure flour?',o:['Scoop with the cup','Weigh it','Guess'],a:1},{q:'Why use room-temperature eggs?',o:['They mix in smoothly','They taste better','No reason'],a:0}]},
 {id:'season',ic:'🧂',t:'Seasoning & Taste',p:['Salt enhances flavour; it doesn’t just make things salty.','Acid (lemon, vinegar) brightens heavy dishes.','Taste as you go and adjust at the end.','Fat carries flavour; sweetness balances bitterness and acidity.'],
  q:[{q:'A dish tastes flat and heavy. Add…',o:['More water','A squeeze of lemon','Flour'],a:1},{q:'When should you taste?',o:['Only at the end','Throughout cooking','Never'],a:1}]},
 {id:'eggs',ic:'🥚',t:'Eggs 101',p:['Eggs set between 62–70 °C — gentle heat keeps them tender.','Soft boil: 6 min. Jammy: 7 min. Hard: 10 min.','Cold water after boiling stops cooking and helps peeling.','Older eggs peel more easily than very fresh ones.'],
  q:[{q:'Jammy boiled egg time?',o:['3 min','7 min','15 min'],a:1},{q:'Why plunge boiled eggs in cold water?',o:['Stop cooking','Add flavour','Make them bigger'],a:0}]},
 {id:'dough',ic:'🍞',t:'Doughs & Gluten',p:['Gluten forms when flour meets water and is worked.','Bread wants lots of gluten → knead it.','Cakes, pancakes & muffins want little gluten → mix gently.','Yeast needs warmth, time and food (sugar from flour).'],
  q:[{q:'For tender pancakes you should…',o:['Mix until perfectly smooth','Mix gently, lumps OK','Knead the batter'],a:1},{q:'What makes bread rise?',o:['Salt','Gas from yeast','Oil'],a:1}]}
];
const SUBS=[ // [missing, swap, icon]
 ['Buttermilk (240 ml)','240 ml milk + 1 tbsp lemon juice or vinegar, rest 5 minutes','🥛'],
 ['Egg (1, in baking)','1 tbsp ground flaxseed + 3 tbsp water, rest 5 minutes — or ¼ cup mashed banana','🥚'],
 ['Butter (baking)','Same amount of coconut oil, or ¾ the amount of vegetable oil','🧈'],
 ['Self-raising flour (150 g)','150 g plain flour + 2 tsp baking powder + pinch of salt','🌾'],
 ['Baking powder (1 tsp)','¼ tsp baking soda + ½ tsp cream of tartar','🧁'],
 ['Brown sugar','White sugar + 1 tbsp molasses or honey per cup','🍬'],
 ['Sour cream','Plain Greek yoghurt, same amount','🥣'],
 ['Heavy cream (for sauces)','Milk + melted butter (3:1), or evaporated milk','🍶'],
 ['Fresh herbs (1 tbsp)','1 tsp dried herbs','🌿'],
 ['Garlic clove','⅛ tsp garlic powder','🧄'],
 ['Lemon juice','Lime juice or white wine vinegar (use a little less)','🍋'],
 ['Cornflour (thickening)','2× the amount of plain flour','🌽'],
 ['Wine (in sauces)','Stock + a splash of vinegar','🍷'],
 ['Honey','Maple syrup or golden syrup','🍯'],
 ['Breadcrumbs','Crushed crackers, oats or cornflakes','🍞'],
 ['Milk','Oat, soy or almond milk, same amount','🥛'],
 ['Coconut milk (400 ml)','400 ml milk + 2 tbsp desiccated coconut, or thinned Greek yoghurt for curries','🥥'],
 ['Ghee','Butter with a splash of oil so it doesn’t burn','🫕'],
 ['Paneer','Extra-firm tofu or halloumi, cut into cubes','🧀'],
 ['Tomato paste (1 tbsp)','3 tbsp passata or ketchup, cooked down a little','🍅'],
 ['Soy sauce','Tamari, or Worcestershire sauce with a pinch of salt','🥢'],
 ['Vanilla extract','Maple syrup, or a little cinnamon','🌼'],
 ['Rice vinegar','Apple cider vinegar with a pinch of sugar','🍶'],
 ['Curry leaves','A bay leaf and a little lime zest','🍃'],
 ['Fresh chilli','A pinch of chilli flakes or cayenne per chilli','🌶️'],
 ['Tamarind (1 tbsp paste)','1 tbsp lime juice + 1 tsp brown sugar','🟤']
];
const UNITS={ // to ml (volume) or g (mass)
 ml:['Millilitres (ml)',1,'v'],l:['Litres (l)',1000,'v'],tsp:['Teaspoons',4.93,'v'],tbsp:['Tablespoons',14.79,'v'],cup:['Cups (US)',236.6,'v'],floz:['Fluid oz',29.57,'v'],
 g:['Grams (g)',1,'m'],kg:['Kilograms',1000,'m'],oz:['Ounces (oz)',28.35,'m'],lb:['Pounds (lb)',453.6,'m'],
 cflour:['Cups of flour',125,'m',1],csugar:['Cups of sugar',200,'m',1],cbutter:['Cups of butter',227,'m',1] /* 1 = a cup of this ingredient, by weight */
};

/* ================= COVER THEMES ================= */
/* every built-in theme: [name, greeting, two washi tapes, three big drawings, floating stickers] */
const SEASONS={
  newyear:['New Year','✦ Happy New Year — new recipes to try!',['confetti','stars'],['cake','goldsparkle','cupcake'],['stars','goldsparkle','burst','dhearts','sparkle']],
  pongal:['Thai Pongal','🌾 Happy Thai Pongal — sweet pongal & sugar cane',['rainbow','leaves'],['sugarcane','pongalpot','kolam'],['sun','kolam','sparkle','rangoli']],
  winter:['Winter','❄ Cosy winter kitchen — soups & warm drinks',['denim','stars'],['soup','mug','teapot'],['snowflake','snowflakes','cloud','sparkle','snowflake']],
  cny:['Lunar New Year','🏮 Happy Lunar New Year — dumplings & good luck',['confetti','checker'],['redlantern','dumplings','orangeslice'],['goldsparkle','redlantern','stars','burst']],
  valentine:['Valentine’s','♡ A little love in every bite',['hearts','lace'],['cupcake','strawberry','macarons'],['heart','dhearts','bow','sparkle']],
  ramadan:['Ramadan','🌙 Ramadan Kareem — gentle suhoor & iftar cooking',['stars','lace'],['lantern','dates','moon'],['moon','stars','lantern','sparkle']],
  eid:['Eid','✦ Eid Mubarak — sweet treats for everyone',['stars','confetti'],['dates','lantern','baklava'],['moon','sparkle','stars','crown']],
  spring:['Spring','🌷 Spring is here — fresh herbs & berries',['floral','leaves'],['tulip','daisy','strawberry'],['sakura','butterfly','bee','tinyflowers']],
  easter:['Easter','🐣 Happy Easter — hot cross buns & painted eggs',['floral','gingham'],['easteregg','tulip','cupcake'],['butterfly','tinyflowers','bee','dhearts']],
  avurudu:['Avurudu','🪔 Subha Aluth Avuruddak! — happy Sinhala & Tamil New Year',['rainbow','confetti'],['coconut','lotus','watalappan'],['sun','lotus','tinyflowers','rangoli']],
  mothers:['Mother’s Day','💐 Happy Mother’s Day — cook something lovely for Mum',['floral','hearts'],['flowers','teapot','cake'],['heart','dhearts','bow','tinyflowers']],
  vesak:['Vesak','🏮 Vesak lanterns & spring blooms',['lemons','floral'],['lantern','lotus','sakura'],['lantern','lotus','sparkle','moon']],
  adha:['Eid al-Adha','✦ Eid al-Adha Mubarak — feasting with family',['stars','lace'],['dates','lantern','baklava'],['moon','crown','goldsparkle','stars']],
  poson:['Poson','🪷 Poson Poya — dansal, lanterns & white lotus',['lace','lemons'],['lotus','lantern','coconut'],['lotus','lantern','moon','sparkle']],
  summer:['Summer','☀ Sunny summer kitchen — cool drinks & fruit',['lemons','mintstripe'],['watermelon','icecream','lemonslice'],['sun','lemonslice','butterfly','sparkle']],
  autumn:['Autumn','🍂 Cosy autumn — pumpkins, pears & spice',['leaves','kraft'],['pumpkin','pear','mushrooms'],['leaves','fern','cinnamon','staranise']],
  halloween:['Halloween','🎃 Spooky season snacks',['checker','stars'],['pumpkin','moon','popcorn'],['moon','stars','sparkle']],
  deepavali:['Deepavali','🪔 Happy Deepavali — lamps, kolam & sweets',['confetti','stars'],['oillamp','rangoli','kolam'],['oillamp','goldsparkle','rangoli','sparkle','burst']],
  christmas:['Christmas','🎄 Merry Christmas & happy baking',['stars','cherries'],['holly','gingerbread','mistletoe'],['snowflake','goldsparkle','holly','bow','snowflakes','star']]};

/* when each cover theme shows. A row is either one stretch of dates (yearly:false) or the same month-days
   every year (yearly:true; it may wrap past New Year). When several rows match a day, the highest priority (p) wins.
   Festivals that follow the moon are listed year by year (approximate dates) — add more years in the
   season_dates table, no code needed. */
function easterOf(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(y,Math.floor(n/31)-1,n%31+1)}
const SEASON_DATES=(()=>{const out=[],pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,
    day=(y,md,n=0)=>new Date(y,Math.floor(md/100)-1,md%100+n),
    once=(s,a,b,p)=>out.push({s,from:iso(a),to:iso(b),yearly:false,p}),yearly=(s,a,b,p)=>out.push({s,from:'2000-'+a,to:'2000-'+b,yearly:true,p});
  /* month*100+day for festivals that move with the moon */
  const CNY={2025:129,2026:217,2027:206,2028:126,2029:213,2030:203},ADHA={2025:606,2026:527,2027:516,2028:505,2029:424,2030:413},
    DEEPAVALI={2025:1020,2026:1108,2027:1029,2028:1017,2029:1105,2030:1026},POSON={2025:610,2026:629,2027:618,2028:606,2029:626,2030:615},
    RAMADAN={2025:[301,330],2026:[218,319],2027:[208,309],2028:[128,226],2029:[116,214],2030:[105,203]};
  for(let y=2025;y<=2030;y++){
    once('cny',day(y,CNY[y],-3),day(y,CNY[y],7),100);
    once('ramadan',day(y,RAMADAN[y][0]),day(y,RAMADAN[y][1]),95);
    once('eid',day(y,RAMADAN[y][1],1),day(y,RAMADAN[y][1],3),94);
    once('adha',day(y,ADHA[y],-1),day(y,ADHA[y],3),93);
    once('deepavali',day(y,DEEPAVALI[y],-5),day(y,DEEPAVALI[y],1),92);
    once('poson',day(y,POSON[y],-5),day(y,POSON[y],1),40)}
  for(let y=2025;y<=2035;y++){const e=easterOf(y),sun=new Date(y,4,1+(7-new Date(y,4,1).getDay())%7+7);
    once('easter',new Date(y,e.getMonth(),e.getDate()-7),new Date(y,e.getMonth(),e.getDate()+1),85);
    once('mothers',new Date(y,4,sun.getDate()-4),sun,50)}/* Mother's Day: the second Sunday of May */
  yearly('avurudu','04-10','04-20',90);yearly('newyear','12-27','01-07',80);yearly('pongal','01-12','01-17',75);
  yearly('christmas','12-01','12-31',70);yearly('valentine','02-01','02-14',65);yearly('winter','01-01','02-29',60);
  yearly('avurudu','04-01','04-09',55);yearly('vesak','05-01','05-31',45);yearly('spring','03-01','04-30',30);
  yearly('summer','05-01','08-31',20);yearly('halloween','10-25','10-31',15);yearly('autumn','01-01','12-31',0);
  return out})();

/* ================= LOOKS, LISTS & STAMPS =================
   Everything below can also come from the cloud tables (see BACKEND.md);
   this is the copy the app ships with. */
const BADGES=[ /* stamps: what earns each one is a rule, so they can live in a table too */
 {id:'first-dish',ic:'🍳',t:'First Dish',d:'Cook any recipe',rule:'cooked',n:1},
 {id:'home-chef',ic:'👩‍🍳',t:'Home Chef',d:'Cook 5 different recipes',rule:'cooked',n:5},
 {id:'master-chef',ic:'🏆',t:'Master Chef',d:'Cook every original recipe',rule:'cooked_all'},
 {id:'baker',ic:'🥐',t:'Baker',d:'Cook all the baking recipes',rule:'cooked_all',f:'category',v:'Baking'},
 {id:'recipe-writer',ic:'✎',t:'Recipe Writer',d:'Add your own recipe',rule:'own_recipes',n:1},
 {id:'scrapbooker',ic:'✿',t:'Scrapbooker',d:'Decorate a recipe page',rule:'decorated'},
 {id:'student',ic:'📚',t:'Student',d:'Pass your first lesson',rule:'lessons',n:1},
 {id:'graduate',ic:'🎓',t:'Graduate',d:'Pass every lesson',rule:'lessons_all'},
 {id:'collector',ic:'♥',t:'Collector',d:'Love 3 recipes',rule:'loved',n:3},
 {id:'century',ic:'★',t:'Century',d:'Earn 100 points',rule:'points',n:100},
 {id:'globetrotter',ic:'🌍',t:'Globetrotter',d:'Cook dishes from 5 cuisines',rule:'cuisines',n:5},
 {id:'sweet-tooth',ic:'🍰',t:'Sweet Tooth',d:'Cook 3 desserts',rule:'cooked',n:3,f:'category',v:'Desserts'},
 {id:'island-cook',ic:'🥥',t:'Island Cook',d:'Cook 3 Sri Lankan dishes',rule:'cooked',n:3,f:'cuisine',v:'Sri Lankan'},
 {id:'photographer',ic:'📷',t:'Photographer',d:'Add a photo of your cooking',rule:'photo'},
 {id:'stylist',ic:'🎨',t:'Stylist',d:'Try a new drawing style',rule:'style'}];
const TABS=[['','Recipes'],['plan','Meal planner'],['learn','Cooking school'],['tools','Kitchen tools'],['list','Shopping list'],['me','My kitchen']];
const TAPE_CYCLE=['gingham','floral','dots','stripes','kraft','hearts','checker','confetti','lace','mintstripe'];
const CUI_IC={Indian:'🪔','Sri Lankan':'🥥','Middle Eastern':'🧆','Fast food':'🍔',Japanese:'🍣',Korean:'🍚',Thai:'🍜',Spanish:'🥘',Greek:'🫒',Belgian:'🧇','Café':'🥑',Italian:'🍝',Chinese:'🥢',French:'🥐',Mexican:'🌮',American:'🥞','Home baking':'🍞'};
const STAPLES=['salt','pepper','black pepper','water','oil','ice'];
const DENS=[['icing sugar',120],['flour',125],['sugar',200],['butter',227],['rice',185],['oats',90],['cocoa',85],['ghee',220]];
const PREV_ART=['biryani','hoppers','hummus','burger','pancakes','rosemary','shiitake','chilipowder'];
const COL_IC=['🔖','🍲','🥗','🍰','☕','🌶️','🥘','🍜','🧁','🌿','🎉','⏱'];
const PENS=['','#5b4636','#c8434b','#e0868f','#e3a33f','#6f9a5a','#55649a','#9b86c4','#fffaf0'];
const PAPERS={cream:'Cream',ruled:'Lined',grid:'Graph',dotted:'Dotted',kraft:'Kraft',blush:'Blush',sage:'Sage',aged:'Old & loved',lemon:'Lemon',sky:'Sky',lilac:'Lilac',mint:'Mint',index:'Index card',checked:'Gingham',linen:'Linen',music:'Music sheet',wash:'Watercolour wash'};
const ACCENTS={sage:['#8fa37c','#dfe6d3'],rose:['#d08b8e','#f5dfdf'],butter:['#d1a23c','#f7ebc4'],sky:['#7f9fb8','#dde8f0'],lavender:['#9d8bb8','#e8e1f1'],terracotta:['#c7714f','#f4dccf'],ink:['#5b4636','#eadfce'],mint:['#6fae9a','#d8eee6'],coral:['#e07a66','#fbe0d8'],plum:['#8e5a7e','#efdbe8'],navy:['#4f6788','#dce3ee'],peach:['#e99a6b','#fbe3d2'],olive:['#8a8f4a','#e9ead2'],berry:['#b5476b','#f6d9e3'],teal:['#3f8f8f','#d6ecec']};
const TAPES={gingham:'Gingham',dots:'Polka dot',stripes:'Stripes',floral:'Floral',kraft:'Kraft',plain:'Plain',hearts:'Hearts',stars:'Starry night',checker:'Checkerboard',grid:'Grid',rainbow:'Rainbow',leaves:'Leaves',cherries:'Cherries',lemons:'Lemons',lace:'Lace',denim:'Denim',confetti:'Confetti',mintstripe:'Mint stripe'};
const CORNERS={gingham:'Gingham',lace:'Polka',stripes:'Candy stripe',floral:'Floral',hearts:'Hearts',photo:'Photo corners',ribbon:'Ribbon bookmark',doily:'Lace doily',washi:'Washi tape',none:'None'};
const TITLE_FONTS=['Dancing Script','Parisienne','Amatic SC','Playfair Display','Caveat Brush','Pacifico','Sacramento','Fredoka','Lobster'];
const HAND_FONTS=['Caveat','Patrick Hand','Kalam','Indie Flower','Shadows Into Light','Gochi Hand','Reenie Beanie','Nanum Pen Script'];
const TABLES={linen:'Linen',wood:'Wooden table',marble:'Marble',gingham:'Gingham cloth',blush:'Rose linen',cork:'Cork board',tiles:'Kitchen tiles',picnic:'Picnic cloth',mintwood:'Painted wood'};
const CAT_LOOK={Breakfast:'sage',Mains:'terracotta',Baking:'rose',Snacks:'sage',Desserts:'rose',Drinks:'sky'};
const ART_STYLES=[['painted','Painted'],['watercolour','Watercolour'],['pencil','Coloured pencil'],['bold','Bold doodle'],['line','Line art'],['blueink','Ink doodle'],['gouache','Gouache'],['block','Two-tone print'],['kawaii','Kawaii'],['crayon','Crayon scribble'],['pixel','Pixel art'],['stitch','Cross-stitch'],['beads','Bead art']];
const INKS=[['#2c3f9c','Cobalt'],['#1f2a5a','Navy'],['#2f6b4f','Forest green'],['#8a2b3a','Burgundy'],['#7a4a2a','Sepia'],['#222222','Black ink'],['#1f6f78','Teal'],['#6a3d9a','Violet'],['#c2452d','Tomato red']];
const DUOS=[['#e5582d:#2a2421','Tomato & ink'],['#2f6fb5:#1f2a44','Blue print'],['#2e8b6a:#21332c','Forest'],['#d94f8a:#3b2540','Berry'],['#e0a526:#4a2f1d','Mustard'],['#7a5bc4:#2a2240','Violet'],['#d23b3b:#1f3a5f','Red & navy'],['#3aa6a0:#5b2a1e','Teal & rust']];
const STICKER_GROUPS=[
 ['doodle','♡ Doodles',['dheart','dhearts','heart','sparkle','stars','star','swirl','arrow','squiggle','circled','sun','cloud','bow','smiley','ddaisy','tinyflowers','rainbow','moon','bee','butterfly','sakura','ladybug','envelope','musicnote','vine','paisley','rangoli','lotus','lantern','tilestar','chefhat','forkknife','steamy','burst','banner','bubble','checkmark','swoosh','dottrail','crown']],
 ['festive','❄ Festive',['holly','mistletoe','snowflake','snowflakes','goldsparkle','sparkle','gift','gingerbread','redlantern','dumplings','oillamp','kolam','pongalpot','sugarcane','easteregg','lantern','lotus','rangoli','moon','stars','crown']],
 ['herb','🌿 Herbs & flowers',['rosemary','thyme','basil','mint','cilantro','curryleaves','lavender','olive','bay','fern','leaves','wheat','flowers','daisy','tulip']],
 ['spice','🌶 Spices',['masaladabba','cardamom','cloves','turmeric','peppercorns','chilipowder','cumin','saffron','ginger','nutmeg','cinnamon','staranise','chili','garlic','mortar','spicejars']],
 ['veg','🥕 Veg',['tomato','eggplant','onion','bellpepper','carrot','corn','broccoli','peas','potato','cucumber','cabbage','beetroot','okra','pumpkin','avocado','radish','leek']],
 ['mush','🍄 Mushrooms',['mushrooms','toadstool','mushroom','shiitake','enoki','oyster','chanterelle','morel','basket']],
 ['fruit','🍓 Fruit',['strawberry','cherries','blueberries','lemon','lime','orangeslice','apple','pear','peach','mango','banana','pomegranate','coconut','fig','watermelon','honey','grapes','kiwi','pineapple','lemonslice']],
 ['kitchen','🥄 Kitchen',['whisk','spoon','rollingpin','flour','milk','eggs','butter','teapot','mug','jar','mitt','fryingpan','kettle','eggtimer','apron']],
 ['words','✎ Words',['homemade','sogood','yummy','yumyum','xoxo','family','trythis','fresh','letseat','spiceitup','chaitime','sahtein','ayubowan','streetfood','comfort','sweet','sunday','season','enjoy','yum','favourite','love','bonappetit']],
 ['food','🍰 Food drawings',[]],
 ['emoji','😊 Emoji',[]],
 ['mine','⬆ Your own',[]]];
const EMOJI='🍓 🍒 🍋 🍑 🍎 🍐 🥑 🥕 🌽 🍄 🌶️ 🧄 🧅 🍅 🥐 🍞 🥞 🧇 🧁 🍰 🎂 🍪 🍩 🍫 🍯 🥛 ☕ 🍵 🧋 🍝 🍜 🍲 🥗 🍕 🥧 🍳 🧀 🥚 🧈 🌿 🌱 🍃 🌸 🌼 🌷 🌻 💐 ♥️ 💕 💗 💛 💚 🤍 ✨ ⭐ 🌟 🌈 ☀️ 🌙 🎀 🦋 🐝 🐞 🐰 🐻 🐱 🐥 😋 🥰 😍 😊 🤤 👩‍🍳 🧑‍🍳 🍽️ 🥄 🔥 💯 ✅ 📌'.split(' ');
const DEF_DECO={
  Breakfast:[{k:'whisk',p:'R',x:78,y:1,s:1.1,r:-12},{k:'flour',p:'L',x:70,y:55,s:1.25,r:-6},{k:'milk',p:'L',x:85,y:52,s:1.05,r:6},{k:'eggs',p:'L',x:74,y:71,s:1,r:0},{k:'flowers',p:'L',x:2,y:88,s:.9,r:-8},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}],
  Baking:[{k:'rollingpin',p:'R',x:76,y:1,s:1.1,r:0},{k:'flour',p:'L',x:72,y:55,s:1.25,r:-6},{k:'eggs',p:'L',x:78,y:72,s:1,r:0},{k:'wheat',p:'L',x:2,y:87,s:.9,r:-10},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}],
  Mains:[{k:'spoon',p:'R',x:80,y:1,s:1.1,r:0},{k:'tomato',p:'L',x:74,y:56,s:.9,r:0},{k:'garlic',p:'L',x:86,y:66,s:.75,r:10},{k:'leaves',p:'L',x:2,y:88,s:.9,r:0},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}],
  Snacks:[{k:'lemon',p:'L',x:74,y:57,s:1.1,r:0},{k:'chili',p:'R',x:82,y:2,s:.8,r:0},{k:'leaves',p:'L',x:2,y:88,s:.9,r:0},{k:'heart',p:'L',x:58,y:4,s:.35,r:-12}]};

/* =========================================================
   EASY MEALS — cheap, quick and microwave food, and the meal types
   that sort them. A recipe's tags are ids from MEAL_TYPES.
   ========================================================= */
const MEAL_TYPES=[ // [id, icon, name, what it means]
  ['student','🎒','Broke student','cheap, filling, a handful of basics'],
  ['parent','🧺','Busy mums & dads','family dinners with little fuss and little washing up'],
  ['microwave','📡','Microwave only','no hob, no oven: just a microwave'],
  ['onepot','🍲','One pot','one pan or tray to wash'],
  ['fit','💪','Workout & healthy','high in protein, full of veg: good for training days'],
  ['quick','⚡','15 minutes','on the table in 15 minutes or less']];
const MEAL_TAGS={omelette:['student','quick'],dal:['student','onepot'],stirfry:['quick','onepot'],shakshuka:['parent','onepot'],avotoast:['quick'],pancakes:['parent'],greeksalad:['fit','quick'],tabbouleh:['fit']};
const EASY_MEALS=[
 {id:'stunoodles',cuisine:'Japanese',tagline:'Instant noodles, but make them dinner',art:'noodles',name:'Upgraded Instant Noodles',emoji:'🍜',bg:'#fbe3c8',cat:'Mains',diff:'Easy',time:10,serves:1,tags:['student','quick','onepot'],
  skills:['Poaching an egg'],desc:'A packet of noodles turned into a proper meal with an egg, frozen veg and a spoon of peanut butter. Costs pennies.',
  ing:[[1,'pack','instant noodles'],[1,'','egg'],[1,'handful','frozen peas or mixed veg'],[1,'tsp','peanut butter'],[1,'tsp','soy sauce'],[1,'','spring onion, sliced (optional)'],[1,'pinch','chilli flakes']],
  steps:[
   {t:'Boil 400 ml of water in a small pan (or boil the kettle and pour it into the pan).'},
   {t:'Add the noodles and frozen veg, and crack the egg into the water beside them. Don’t stir for 3 minutes.',timer:180,w:'Leaving it alone lets the egg set in one piece, like a poached egg.'},
   {t:'Take the pan off the heat. Stir in half the flavour sachet, the peanut butter and the soy sauce.',w:'Half the sachet is plenty with peanut butter — and much less salt.'},
   {t:'Tip into a bowl and top with spring onion and chilli flakes.'}]},
 {id:'chickpeacurry',cuisine:'Indian',tagline:'Store-cupboard curry in one pan',art:'chickpeacurry',name:'15-Minute Chickpea Curry',emoji:'🍛',bg:'#f6dcb4',cat:'Mains',diff:'Easy',time:20,serves:4,tags:['student','parent','onepot'],
  skills:['Blooming spices'],desc:'Tins of chickpeas, tomatoes and coconut milk become a creamy curry. Freezes well, so make the lot and save some.',
  ing:[[1,'tbsp','oil'],[1,'','onion, chopped'],[2,'cloves','garlic, crushed'],[2,'tbsp','curry powder'],[1,'tin','chickpeas, drained'],[1,'tin','chopped tomatoes'],[1,'tin','coconut milk'],[2,'handfuls','spinach'],[1,'pinch','salt'],[null,'','To serve',1],[1,'','rice or flatbreads']],
  steps:[
   {t:'Fry the onion in the oil over a medium heat until soft.',timer:300},
   {t:'Add the garlic and curry powder and stir for 1 minute.',timer:60,w:'Cooking the spices in oil wakes up their flavour.'},
   {t:'Tip in the chickpeas, tomatoes and coconut milk. Simmer for 10 minutes, stirring now and then.',timer:600},
   {t:'Stir in the spinach until it wilts, then taste and add salt.'},
   {t:'Serve with rice or warm flatbreads. Cool leftovers and freeze them in portions.'}]},
 {id:'lentilsoup',cuisine:'Middle Eastern',tagline:'Warming, filling and almost free',art:'soup',name:'Red Lentil Soup',emoji:'🥣',bg:'#f8d6b0',cat:'Soups',diff:'Easy',time:30,serves:4,tags:['student','parent','onepot'],
  skills:['Blending hot soup'],desc:'Red lentils cook down to a thick, golden soup with no soaking. Kids like it blended smooth.',
  ing:[[1,'tbsp','oil'],[1,'','onion, chopped'],[1,'','carrot, chopped'],[1,'tsp','ground cumin'],[200,'g','red lentils, rinsed'],[1.2,'l','vegetable stock'],[0.5,'','lemon, juiced'],[1,'pinch','salt']],
  steps:[
   {t:'Soften the onion and carrot in the oil for 5 minutes.',timer:300},
   {t:'Stir in the cumin, then add the lentils and stock.'},
   {t:'Simmer for 20 minutes until the lentils fall apart.',timer:1200,w:'Red lentils have no skins, so they break down by themselves.'},
   {t:'Blend until smooth (or leave it rustic), add the lemon juice and season to taste.',w:'Lemon at the end makes the whole pot taste brighter.'}]},
 {id:'quesadilla',cuisine:'Mexican',tagline:'Crispy, melty, ten minutes',art:'quesadilla',name:'Bean & Cheese Quesadilla',emoji:'🫓',bg:'#f9e4b0',cat:'Snacks',diff:'Easy',time:12,serves:2,tags:['student','parent','quick'],
  skills:['Dry-frying'],desc:'Mashed beans and cheese folded into tortillas and toasted until crisp. A sandwich press does it too.',
  ing:[[4,'','flour tortillas'],[1,'tin','kidney or black beans, drained'],[100,'g','cheese, grated'],[1,'tsp','ground cumin or taco seasoning'],[1,'handful','sweetcorn (optional)'],[1,'spoon','salsa or ketchup, to dip']],
  steps:[
   {t:'Mash the beans roughly with the cumin.'},
   {t:'Spread the beans over half of each tortilla, add cheese and sweetcorn, and fold over.'},
   {t:'Cook in a dry frying pan over a medium heat for 2–3 minutes a side until golden.',timer:300,w:'No oil needed: the dry heat makes the tortilla crisp.'},
   {t:'Cut into wedges and dip in salsa.'}]},
 {id:'eggfriedrice',cuisine:'Chinese',tagline:'The best thing to do with leftover rice',art:'friedrice',name:'Egg Fried Rice',emoji:'🍚',bg:'#f7ecc2',cat:'Mains',diff:'Easy',time:15,serves:2,tags:['student','quick','onepot'],
  skills:['Stir-frying'],desc:'Cold cooked rice, eggs and frozen veg fried hot and fast. Better than a takeaway, at a fraction of the price.',
  ing:[[1,'tbsp','oil'],[2,'','eggs, beaten'],[300,'g','cold cooked rice'],[2,'handfuls','frozen peas and sweetcorn'],[2,'tbsp','soy sauce'],[2,'','spring onions, sliced']],
  steps:[
   {t:'Heat the oil in a wok or big frying pan until very hot.'},
   {t:'Pour in the eggs and scramble for 30 seconds until just set, then push them aside.',timer:30},
   {t:'Add the rice and frozen veg and keep it moving for 4 minutes.',timer:240,w:'Cold, day-old rice is drier, so the grains fry instead of turning mushy.'},
   {t:'Stir in the soy sauce and spring onions and serve straight away.'}]},
 {id:'mugomelette',cuisine:'',tagline:'Breakfast in a mug, in 2 minutes',art:'mugomelette',name:'Microwave Mug Omelette',emoji:'🥚',bg:'#fdf0c4',cat:'Breakfast',diff:'Easy',time:5,serves:1,tags:['microwave','student','quick'],
  skills:['Microwaving in bursts'],desc:'Eggs whisked in a mug with cheese and whatever’s in the fridge.',
  ing:[[2,'','eggs'],[1,'tbsp','milk'],[1,'handful','grated cheese'],[1,'handful','chopped ham, pepper or spinach'],[1,'pinch','salt and pepper']],
  steps:[
   {t:'Grease a big microwave-safe mug. Whisk the eggs and milk in it with a fork.'},
   {t:'Stir in the cheese, fillings and seasoning.'},
   {t:'Microwave on high for 45 seconds, stir, then 30–45 seconds more until just set.',timer:90,w:'Short bursts with a stir stop the outside turning rubbery before the middle cooks.'},
   {t:'Let it stand for 1 minute: it keeps cooking in the mug.',timer:60}]},
 {id:'jacketpotato',cuisine:'',tagline:'Fluffy jacket potato without the hour in the oven',art:'jacketpotato',name:'Microwave Jacket Potato',emoji:'🥔',bg:'#efdcb8',cat:'Mains',diff:'Easy',time:15,serves:1,tags:['microwave','student','parent'],
  skills:['Pricking and turning'],desc:'A baking potato cooked in the microwave in about 10 minutes. Top with beans, cheese or tuna mayo.',
  ing:[[1,'','large baking potato'],[1,'tsp','butter'],[1,'pinch','salt'],[null,'','Toppings',1],[0.5,'tin','baked beans'],[1,'handful','grated cheese']],
  steps:[
   {t:'Scrub the potato and prick it all over with a fork 6–8 times.',w:'Pricking lets steam out, so the potato doesn’t burst.'},
   {t:'Microwave on a plate, uncovered, on high for 5 minutes.',timer:300},
   {t:'Turn it over and microwave for 3–5 minutes more, until a knife slides in easily.',timer:240},
   {t:'Wrap in a clean tea towel and rest for 2 minutes. Warm the beans meanwhile.',timer:120,w:'Resting lets the middle finish cooking evenly.'},
   {t:'Split, add butter and salt, and pile on the toppings. Want crisp skin? 5 minutes in a hot oven or air fryer.'}]},
 {id:'mugmac',cuisine:'American',tagline:'Mac & cheese for one, in one mug',art:'mugmac',name:'Mug Mac & Cheese',emoji:'🧀',bg:'#fde7a8',cat:'Mains',diff:'Easy',time:8,serves:1,tags:['microwave','student','quick'],
  skills:['Stopping boil-overs'],desc:'Pasta cooked right in a mug, then stirred with milk and cheese.',
  ing:[[50,'g','small pasta (macaroni)'],[120,'ml','water'],[3,'tbsp','milk'],[40,'g','cheddar, grated'],[1,'pinch','salt and pepper']],
  steps:[
   {t:'Put the pasta and water in a large mug — it should be no more than half full.',w:'Pasta water foams up, so a big mug stops it spilling over.'},
   {t:'Microwave on high for 2 minutes, stir, then in 1-minute bursts (stirring each time) until the pasta is soft and the water is absorbed — 4–5 minutes in all.',timer:240},
   {t:'Stir in the milk and cheese, then microwave for 30 seconds more.',timer:30},
   {t:'Stir well and season. Careful — the mug will be hot.'}]},
 {id:'mugcake',cuisine:'',tagline:'Warm chocolate cake in 3 minutes',art:'cupcake',name:'Chocolate Mug Cake',emoji:'🍫',bg:'#e9d2c0',cat:'Desserts',diff:'Easy',time:5,serves:1,tags:['microwave','student','quick'],
  skills:['Not overcooking'],desc:'A rich, gooey cake mixed and baked in the mug you eat it from.',
  ing:[[4,'tbsp','plain flour'],[3,'tbsp','sugar'],[2,'tbsp','cocoa powder'],[0.25,'tsp','baking powder'],[3,'tbsp','milk'],[2,'tbsp','vegetable oil'],[1,'tbsp','chocolate chips (optional)']],
  steps:[
   {t:'Mix the flour, sugar, cocoa and baking powder in a big mug.'},
   {t:'Stir in the milk and oil until smooth, then add the chocolate chips.'},
   {t:'Microwave on high for 70–90 seconds, until risen but still a little sticky on top.',timer:80,w:'It keeps cooking as it stands; cooked too long it turns spongy and dry.'},
   {t:'Let it cool for 1 minute before eating.',timer:60}]},
 {id:'microporridge',cuisine:'',tagline:'Creamy oats, no pan to scrub',art:'mug',name:'Microwave Porridge',emoji:'🥣',bg:'#f3e6cf',cat:'Breakfast',diff:'Easy',time:5,serves:1,tags:['microwave','student','parent','quick'],
  skills:['Stirring halfway'],desc:'Oats and milk cooked in a bowl in 3 minutes. Top with banana, honey, jam or peanut butter.',
  ing:[[40,'g','rolled oats'],[250,'ml','milk or water'],[1,'pinch','salt'],[1,'','banana, sliced'],[1,'tsp','honey']],
  steps:[
   {t:'Mix the oats, milk and salt in a large microwave-safe bowl.',w:'A big bowl gives the oats room to bubble up.'},
   {t:'Microwave on high for 1½ minutes, stir, then 1 minute more.',timer:150},
   {t:'Stir, let it stand for 1 minute to thicken, and add the toppings.',timer:60}]},
 {id:'overnightoats',cuisine:'',tagline:'Make it tonight, grab it tomorrow',art:'jar',name:'Overnight Oats',emoji:'🫙',bg:'#e5ead6',cat:'Breakfast',diff:'Easy',time:5,serves:1,tags:['student','parent','quick'],
  skills:['Soaking'],desc:'No cooking at all: oats soak in milk and yoghurt overnight. Make a few jars on Sunday for the week.',
  ing:[[40,'g','rolled oats'],[120,'ml','milk'],[2,'tbsp','yoghurt'],[1,'tsp','honey or jam'],[1,'handful','berries or grated apple']],
  steps:[
   {t:'Stir the oats, milk, yoghurt and honey together in a jar or tub.'},
   {t:'Put the lid on and leave in the fridge overnight (at least 4 hours).',w:'The oats soften by soaking up the milk, so there’s nothing to cook.'},
   {t:'In the morning, stir, add the fruit and eat cold — or warm it for 1 minute in the microwave.'}]},
 {id:'traybake',cuisine:'',tagline:'Chop, tray, oven, done',art:'traybake',name:'One-Tray Chicken & Veg',emoji:'🍗',bg:'#f6dcc4',cat:'Mains',diff:'Easy',time:45,serves:4,tags:['parent','onepot'],
  skills:['Roasting'],desc:'Chicken thighs roasted on one tray with potatoes and veg. Ten minutes of work, then the oven does the rest.',
  ing:[[8,'','chicken thighs (bone in)'],[600,'g','baby potatoes, halved'],[2,'','peppers, in chunks'],[1,'','red onion, in wedges'],[2,'tbsp','oil'],[2,'tsp','paprika or mixed herbs'],[1,'pinch','salt and pepper']],
  steps:[
   {t:'Heat the oven to 200 °C (180 °C fan, gas 6).',w:'Fan ovens run hotter, so they need about 20 °C less.'},
   {t:'Toss everything on a big tray with the oil, paprika, salt and pepper. Chicken skin side up.',w:'One layer with space around each piece roasts; a crowded tray steams.'},
   {t:'Roast for 40 minutes, turning the veg once, until the chicken is golden and its juices run clear.',timer:2400},
   {t:'Serve straight from the tray.'}]},
 {id:'hiddenveg',cuisine:'Italian',tagline:'Five vegetables they’ll never spot',art:'tomatopasta',name:'Hidden-Veg Tomato Pasta',emoji:'🍝',bg:'#f8d2c4',cat:'Mains',diff:'Easy',time:25,serves:4,tags:['parent','student'],
  skills:['Blending a sauce'],desc:'A smooth tomato sauce with carrot, pepper, courgette and spinach blended in. Make double and freeze half.',
  ing:[[1,'tbsp','oil'],[1,'','onion'],[1,'','carrot'],[1,'','red pepper'],[1,'','courgette'],[2,'tins','chopped tomatoes'],[1,'handful','spinach'],[400,'g','pasta'],[1,'handful','grated cheese']],
  steps:[
   {t:'Chop the veg roughly and soften in the oil for 8 minutes.',timer:480},
   {t:'Add the tomatoes and simmer for 10 minutes. Cook the pasta meanwhile.',timer:600},
   {t:'Stir in the spinach, then blend the sauce until completely smooth.',w:'Smooth means no lumps for fussy eaters to pick out.'},
   {t:'Toss with the drained pasta and top with cheese.'}]},
 {id:'ricecookerchicken',cuisine:'Chinese',tagline:'Press the button and walk away',art:'ricecooker',name:'Rice-Cooker Chicken & Rice',emoji:'🍚',bg:'#f2e8cf',cat:'Mains',diff:'Easy',time:40,serves:3,tags:['parent','student','onepot'],
  skills:['Using a rice cooker'],desc:'Rice, chicken and veg cooked together in a rice cooker with ginger and soy. No watching, no pans.',
  ing:[[300,'g','rice, rinsed'],[3,'','chicken thighs (boneless), sliced'],[2,'tbsp','soy sauce'],[1,'tsp','grated ginger'],[1,'tsp','sesame oil'],[1,'handful','frozen peas or chopped carrot']],
  steps:[
   {t:'Put the rinsed rice in the rice cooker with water up to its line for that amount of rice.',w:'Rinsing washes off loose starch so the rice doesn’t clump.'},
   {t:'Mix the chicken with the soy, ginger and sesame oil, and lay it with the veg on top of the rice.'},
   {t:'Close the lid and press Cook. When it switches to Keep warm, leave it for 10 minutes more.',timer:600},
    {t:'Check the chicken is cooked through, then fluff and serve.'}]},
 {id:'stuffedpeppers',cuisine:'',tagline:'Colourful peppers baked full of rice, mince and cheese',art:'stuffedpepper',name:'Stuffed Peppers',emoji:'🫑',bg:'#f6d6c2',cat:'Mains',diff:'Easy',time:50,serves:4,tags:['parent','fit'],
  skills:['Par-baking'],desc:'Halved peppers filled with lean mince, rice, tomatoes and herbs, then baked under melted cheese. Swap the mince for a tin of lentils to make it vegetarian. About 30 g protein a serving.',
  ing:[[4,'','large peppers (red, yellow or orange)'],[1,'tbsp','olive oil'],[1,'','onion, chopped'],[2,'cloves','garlic, crushed'],[400,'g','lean beef or turkey mince (or 1 tin lentils, drained)'],[1,'tsp','smoked paprika'],[1,'tsp','dried oregano'],[1,'tin','chopped tomatoes'],[250,'g','cooked rice (a pouch is fine)'],[1,'pinch','salt and pepper'],[60,'g','cheddar or mozzarella, grated'],[1,'handful','parsley, chopped']],
  steps:[
   {t:'Heat the oven to 200 °C (180 °C fan, gas 6). Halve the peppers lengthways through the stalk and scoop out the seeds.'},
   {t:'Put them cut side up in a baking dish, brush with a little oil and bake for 10 minutes.',timer:600,w:'A head start softens the peppers, so they are tender by the time the filling is hot.'},
   {t:'Meanwhile, soften the onion in the oil for 5 minutes, add the garlic and mince, and fry until browned.',timer:420},
   {t:'Stir in the paprika, oregano and tomatoes and simmer for 5 minutes, then mix in the rice and season.',timer:300,w:'A thick filling stays in the peppers instead of running out.'},
   {t:'Spoon the filling into the peppers, top with cheese and bake for 20 minutes until golden.',timer:1200},
   {t:'Scatter with parsley. Leftovers keep in the fridge for 3 days and reheat well in the microwave.'}]},
 {id:'quinoabowl',cuisine:'',tagline:'A high-protein bowl for training days',art:'powerbowl',name:'Chicken & Quinoa Power Bowl',emoji:'🥗',bg:'#dfeccf',cat:'Mains',diff:'Easy',time:30,serves:2,tags:['fit'],
  skills:['Cooking quinoa'],desc:'Spiced chicken, fluffy quinoa, chickpeas and crunchy veg with a lemony yoghurt dressing. About 45 g protein a bowl, and it packs well for lunch.',
  ing:[[2,'','chicken breasts'],[1,'tsp','paprika'],[1,'tsp','olive oil'],[100,'g','quinoa, rinsed'],[0.5,'tin','chickpeas, drained'],[1,'','cucumber, diced'],[10,'','cherry tomatoes, halved'],[1,'handful','spinach'],[null,'','Dressing',1],[4,'tbsp','Greek yoghurt'],[0.5,'','lemon, juiced'],[1,'pinch','salt']],
  steps:[
   {t:'Simmer the quinoa in twice its volume of water for 12–15 minutes until the little tails show, then drain.',timer:840,w:'Rinsing first washes off its bitter coating.'},
   {t:'Rub the chicken with oil, paprika and salt and cook in a pan over a medium heat, 6 minutes a side, until cooked through.',timer:720},
   {t:'Rest the chicken for 5 minutes, then slice it.',timer:300,w:'Resting keeps the juices in, so lean chicken doesn’t dry out.'},
   {t:'Mix the yoghurt, lemon juice and salt for the dressing.'},
   {t:'Build the bowls: spinach, quinoa, chickpeas, cucumber, tomatoes and chicken, with the dressing on top.'}]},
 {id:'salmontray',cuisine:'',tagline:'Omega-3, slow carbs and greens on one tray',art:'salmon',name:'Salmon, Sweet Potato & Greens',emoji:'🐟',bg:'#f8dccc',cat:'Mains',diff:'Easy',time:35,serves:2,tags:['fit','onepot','parent'],
  skills:['Roasting fish'],desc:'Sweet potato roasts first, then salmon and broccoli join it on the same tray. About 30 g protein a serving.',
  ing:[[2,'','sweet potatoes, in chunks'],[1,'tbsp','olive oil'],[1,'tsp','smoked paprika'],[2,'','salmon fillets'],[1,'head','broccoli, in florets'],[1,'','lemon, in wedges'],[1,'pinch','salt and pepper']],
  steps:[
   {t:'Heat the oven to 200 °C (180 °C fan, gas 6). Toss the sweet potato with half the oil, the paprika and salt on a tray and roast for 15 minutes.',timer:900},
   {t:'Push the potatoes to the sides. Add the salmon in the middle and the broccoli around it, drizzle with the rest of the oil and season.'},
   {t:'Roast for 12–15 minutes, until the salmon flakes easily.',timer:780,w:'Salmon goes dry if overcooked: stop when the middle is just opaque.'},
   {t:'Squeeze the lemon over and serve.'}]},
 {id:'turkeychilli',cuisine:'Mexican',tagline:'A big batch of lean chilli for the week',art:'chilli',name:'Turkey & Bean Chilli',emoji:'🌶️',bg:'#f4cdb8',cat:'Mains',diff:'Easy',time:40,serves:4,tags:['fit','onepot','parent'],
  skills:['Batch cooking'],desc:'Lean turkey mince, two kinds of beans and plenty of veg. Make it on Sunday and eat it all week with rice, a jacket potato or salad. About 35 g protein a serving.',
  ing:[[1,'tbsp','oil'],[1,'','onion, chopped'],[1,'','red pepper, chopped'],[2,'cloves','garlic'],[500,'g','lean turkey mince'],[2,'tsp','chilli powder'],[1,'tsp','ground cumin'],[2,'tins','chopped tomatoes'],[1,'tin','kidney beans, drained'],[1,'tin','black beans, drained'],[1,'pinch','salt']],
  steps:[
   {t:'Soften the onion and pepper in the oil for 5 minutes, then add the garlic.',timer:300},
   {t:'Add the mince and break it up as it browns.',timer:420},
   {t:'Stir in the spices for a minute, then the tomatoes and beans.',w:'Toasting the spices in the pan first gives a deeper flavour.'},
   {t:'Simmer for 20 minutes, stirring now and then, until thick. Season to taste.',timer:1200},
   {t:'Cool what you won’t eat now and keep it in tubs in the fridge (3 days) or freezer (3 months).'}]},
 {id:'yoghurtbowl',cuisine:'',tagline:'Five-minute high-protein breakfast',art:'yoghurt',name:'Greek Yoghurt Protein Bowl',emoji:'🫐',bg:'#e2def2',cat:'Breakfast',diff:'Easy',time:5,serves:1,tags:['fit','quick','student'],
  skills:['Balancing a breakfast'],desc:'Thick yoghurt with berries, oats, seeds and peanut butter. No cooking, and about 25 g protein.',
  ing:[[200,'g','Greek yoghurt or skyr (low fat)'],[1,'handful','berries (frozen are fine)'],[2,'tbsp','oats or granola'],[1,'tbsp','peanut butter'],[1,'tsp','chia or pumpkin seeds'],[1,'tsp','honey (optional)']],
  steps:[
   {t:'Spoon the yoghurt into a bowl.'},
   {t:'Top with the berries, oats and seeds.',w:'Frozen berries thaw in a few minutes and cost much less.'},
   {t:'Swirl in the peanut butter and a little honey if you like.'}]},
 {id:'tofustirfry',cuisine:'Chinese',tagline:'Crispy tofu, plant protein, ready fast',art:'tofu',name:'Crispy Tofu & Veg Stir-Fry',emoji:'🥦',bg:'#dcecd6',cat:'Mains',diff:'Easy',time:25,serves:2,tags:['fit','student'],
  skills:['Pressing tofu'],desc:'Golden cubes of tofu with broccoli, peppers and edamame in a garlicky soy sauce. Vegan, and about 25 g protein a serving.',
  ing:[[280,'g','firm tofu'],[1,'tbsp','cornflour'],[1,'tbsp','oil'],[1,'head','broccoli, in small florets'],[1,'','red pepper, sliced'],[100,'g','frozen edamame'],[2,'cloves','garlic'],[3,'tbsp','soy sauce'],[1,'tsp','honey or maple syrup'],[1,'tsp','sesame oil'],[null,'','To serve',1],[1,'','rice or noodles']],
  steps:[
   {t:'Wrap the tofu in a clean towel and press it under something heavy for 10 minutes, then cut into cubes.',timer:600,w:'Squeezing out water lets the tofu crisp instead of steam.'},
   {t:'Toss the tofu in cornflour and fry in the oil, turning, until golden all over.',timer:480},
   {t:'Take it out, then stir-fry the broccoli, pepper and edamame for 4 minutes.',timer:240},
   {t:'Add the garlic, soy, honey and sesame oil, return the tofu and toss for a minute.',timer:60},
   {t:'Serve over rice or noodles.'}]},
 {id:'pbsmoothie',cuisine:'',tagline:'A post-workout shake without the powder',art:'smoothie',name:'Peanut Butter Banana Smoothie',emoji:'🥤',bg:'#f6e3c4',cat:'Drinks',diff:'Easy',time:5,serves:1,tags:['fit','quick','student'],
  skills:['Blending'],desc:'Banana, oats, peanut butter, yoghurt and milk blended thick. About 25 g protein, with no protein powder needed.',
  ing:[[1,'','ripe banana (frozen is best)'],[250,'ml','milk or soya milk'],[150,'g','Greek yoghurt'],[1,'tbsp','peanut butter'],[2,'tbsp','oats'],[1,'pinch','cinnamon']],
  steps:[
   {t:'Put the milk in the blender first, then everything else.',w:'Liquid at the bottom helps the blades catch.'},
   {t:'Blend for about 45 seconds until smooth and thick.',timer:45},
   {t:'Drink straight away. Slice and freeze old bananas to make it colder and thicker.'}]},
 {id:'beanstoast',cuisine:'',tagline:'The student classic, made properly',art:'beanstoast',name:'Cheesy Beans on Toast',emoji:'🫘',bg:'#f6d9bf',cat:'Breakfast',diff:'Easy',time:8,serves:1,tags:['student','quick'],
  skills:['Seasoning a tin'],desc:'A tin of beans livened up with butter, Worcestershire sauce and pepper, on thick toast under melted cheese. Add a fried egg on top for more protein.',
  ing:[[1,'tin','baked beans'],[1,'tsp','butter'],[1,'dash','Worcestershire sauce or hot sauce'],[1,'pinch','black pepper'],[2,'slices','thick bread'],[1,'handful','grated cheese'],[1,'','egg (optional)']],
  steps:[
   {t:'Warm the beans in a small pan (or a bowl in the microwave for 2 minutes, stirring halfway) with the butter, Worcestershire sauce and pepper.',timer:120,w:'A little butter and a sharp sauce make cheap beans taste rich.'},
   {t:'Toast the bread.'},
   {t:'Pile the beans on the toast, scatter over the cheese and let it melt — or flash it under the grill.'},
   {t:'Top with a fried egg if you like.'}]},
 {id:'tunapastabake',cuisine:'Italian',tagline:'Cupboard tins into a bubbling bake',art:'pastabake',name:'Tuna Pasta Bake',emoji:'🧀',bg:'#f8e3b8',cat:'Mains',diff:'Easy',time:35,serves:4,tags:['student','parent'],
  skills:['Making a quick cheese sauce'],desc:'Pasta, tinned tuna and sweetcorn in a creamy sauce under a crunchy cheese top. Feeds four for very little, and the leftovers make tomorrow’s lunch.',
  ing:[[300,'g','pasta (penne or fusilli)'],[2,'tins','tuna, drained'],[1,'tin','sweetcorn, drained'],[30,'g','butter'],[2,'tbsp','plain flour'],[500,'ml','milk'],[100,'g','cheddar, grated'],[1,'tsp','mustard (optional)'],[1,'pinch','salt and pepper']],
  steps:[
   {t:'Heat the oven to 200 °C (180 °C fan, gas 6). Cook the pasta for 2 minutes less than the packet says, then drain.',w:'It finishes cooking in the oven, so it won’t go mushy.'},
   {t:'Melt the butter in the same pan, stir in the flour for a minute, then whisk in the milk a splash at a time.',timer:60},
   {t:'Keep stirring over a medium heat until it thickens, about 5 minutes. Stir in most of the cheese, the mustard and seasoning.',timer:300},
   {t:'Mix in the pasta, tuna and sweetcorn, tip into a dish and top with the rest of the cheese.'},
   {t:'Bake for 20 minutes until golden and bubbling.',timer:1200}]},
 {id:'potatohash',cuisine:'',tagline:'Crispy potatoes, onions and eggs in one pan',art:'fryingpan',name:'Potato & Egg Hash',emoji:'🥔',bg:'#f3dcb2',cat:'Mains',diff:'Easy',time:25,serves:2,tags:['student','onepot'],
  skills:['Getting potatoes crispy'],desc:'Diced potatoes fried until crisp with onion and whatever veg needs using up, with eggs cooked right in the pan. Great with leftover boiled potatoes.',
  ing:[[3,'','potatoes, diced small'],[2,'tbsp','oil'],[1,'','onion, sliced'],[1,'handful','leftover veg, frozen peas or chopped pepper'],[1,'tsp','paprika'],[2,'','eggs'],[1,'pinch','salt and pepper']],
  steps:[
   {t:'Microwave the diced potato in a covered bowl for 5 minutes (or boil for 5) until nearly soft.',timer:300,w:'Part-cooking first means the outside crisps before the inside burns.'},
   {t:'Fry the potato in the oil over a medium-high heat for 10 minutes, turning only now and then.',timer:600},
   {t:'Add the onion, veg and paprika and cook for 5 minutes more.',timer:300},
   {t:'Make two dips, crack in the eggs, cover with a lid or plate and cook for 3–4 minutes until the whites set.',timer:210},
   {t:'Season and eat straight from the pan.'}]},
 {id:'aglioolio',cuisine:'Italian',tagline:'Five ingredients, fifteen minutes',art:'spaghetti',name:'Garlic & Chilli Spaghetti',emoji:'🍝',bg:'#f6e8c6',cat:'Mains',diff:'Easy',time:15,serves:2,tags:['student','quick'],
  skills:['Using pasta water'],desc:'The cheapest pasta there is: spaghetti tossed with garlic gently fried in olive oil, chilli and parsley. Called aglio e olio in Italy.',
  ing:[[200,'g','spaghetti'],[4,'tbsp','olive oil'],[4,'cloves','garlic, thinly sliced'],[1,'pinch','chilli flakes'],[1,'handful','parsley, chopped'],[1,'handful','grated parmesan or cheddar (optional)']],
  steps:[
   {t:'Cook the spaghetti in well-salted boiling water. Save a mug of the cooking water before draining.',timer:600},
   {t:'Meanwhile, warm the oil and garlic in a frying pan over a low heat until the garlic is pale gold, about 3 minutes. Add the chilli.',timer:180,w:'Low heat keeps the garlic sweet; burnt garlic turns bitter.'},
   {t:'Add the drained spaghetti and a few splashes of the pasta water and toss hard until glossy.',w:'The starchy water turns the oil into a silky sauce that clings.'},
   {t:'Toss in the parsley and cheese and serve.'}]},
 {id:'bananapancakes',cuisine:'',tagline:'Three ingredients, no flour, no scales',art:'bananapancakes',name:'3-Ingredient Banana Pancakes',emoji:'🍌',bg:'#fbe9b4',cat:'Breakfast',diff:'Easy',time:10,serves:1,tags:['student','parent','quick'],
  skills:['Cooking small pancakes'],desc:'Mashed banana, eggs and oats make soft little pancakes. A good use for brown bananas, and kids love them.',
  ing:[[1,'','ripe banana'],[2,'','eggs'],[3,'tbsp','oats'],[1,'tsp','butter or oil'],[1,'drizzle','honey or yoghurt, to serve']],
  steps:[
   {t:'Mash the banana well, then beat in the eggs and oats.'},
   {t:'Heat the butter in a non-stick pan over a medium-low heat.'},
   {t:'Drop in spoonfuls of batter and cook for 1–2 minutes a side, until golden.',timer:120,w:'Keep them small and the heat gentle: with no flour they’re delicate to flip.'},
   {t:'Serve with honey or yoghurt.'}]},
 {id:'lentilbolognese',cuisine:'Italian',tagline:'A rich ragù for a fraction of the price',art:'bolognese',name:'Lentil Bolognese',emoji:'🍅',bg:'#f6cfc0',cat:'Mains',diff:'Easy',time:35,serves:4,tags:['student','parent','onepot'],
  skills:['Building a sauce'],desc:'Red lentils simmered with veg and tomatoes into a thick, meaty-tasting sauce. Freezes perfectly, and works in lasagne or on a jacket potato too.',
  ing:[[1,'tbsp','oil'],[1,'','onion, chopped'],[1,'','carrot, grated'],[2,'cloves','garlic'],[150,'g','red lentils, rinsed'],[2,'tins','chopped tomatoes'],[1,'tbsp','tomato purée'],[1,'','stock cube'],[1,'tsp','dried mixed herbs'],[400,'ml','water'],[null,'','To serve',1],[300,'g','spaghetti'],[1,'handful','grated cheese']],
  steps:[
   {t:'Soften the onion and carrot in the oil for 5 minutes, then add the garlic.',timer:300,w:'Grated carrot melts into the sauce and adds sweetness.'},
   {t:'Stir in the lentils, tomatoes, purée, crumbled stock cube, herbs and water.'},
   {t:'Simmer for 25 minutes, stirring often and adding a splash of water if it gets too thick.',timer:1500},
   {t:'Serve over spaghetti with cheese. Freeze extra portions in tubs.'}]},
 {id:'bakednuggets',cuisine:'',tagline:'Crunchy oven nuggets kids actually eat',art:'nuggets',name:'Oven-Baked Chicken Nuggets',emoji:'🍗',bg:'#f6dcae',cat:'Mains',diff:'Easy',time:30,serves:4,tags:['parent'],
  skills:['Breadcrumbing'],desc:'Chicken pieces in crispy breadcrumbs, baked not fried. Freeze some uncooked on a tray for an even quicker dinner another night.',
  ing:[[3,'','chicken breasts, in chunks'],[3,'tbsp','plain flour'],[1,'','egg, beaten'],[80,'g','breadcrumbs or crushed cornflakes'],[1,'tsp','paprika'],[1,'tbsp','oil'],[1,'pinch','salt'],[null,'','To serve',1],[1,'','oven chips, peas or salad']],
  steps:[
   {t:'Heat the oven to 220 °C (200 °C fan, gas 7) and oil a baking tray.'},
   {t:'Set out three bowls: flour with salt, the beaten egg, and the breadcrumbs mixed with paprika.'},
   {t:'Coat each piece in flour, then egg, then crumbs, and lay them on the tray.',w:'Flour helps the egg stick, and the egg holds the crumbs on.'},
   {t:'Drizzle with oil and bake for 18–20 minutes, turning halfway, until golden and cooked through.',timer:1200}]},
 {id:'muffinfrittatas',cuisine:'',tagline:'Make a batch for lunchboxes and snacks',art:'frittata',name:'Mini Veggie Frittatas',emoji:'🧁',bg:'#fbefc2',cat:'Snacks',diff:'Easy',time:25,serves:6,tags:['parent','fit'],
  skills:['Baking eggs'],desc:'Eggs baked in a muffin tin with cheese and chopped veg. They keep for 3 days in the fridge and are good cold, so they’re handy for lunchboxes.',
  ing:[[6,'','eggs'],[3,'tbsp','milk'],[1,'handful','grated cheese'],[1,'handful','spinach, chopped'],[1,'','pepper, finely diced'],[2,'','spring onions, sliced'],[1,'pinch','salt and pepper'],[1,'tsp','oil, for the tin']],
  steps:[
   {t:'Heat the oven to 180 °C (160 °C fan, gas 4) and oil a 12-hole muffin tin well.'},
   {t:'Divide the veg and cheese between the holes.'},
   {t:'Whisk the eggs, milk and seasoning and pour over, filling each hole about three-quarters full.',w:'They puff up as they bake, then settle.'},
   {t:'Bake for 15–18 minutes until set in the middle.',timer:960},
   {t:'Cool for 5 minutes, then run a knife round each one to lift it out.',timer:300}]},
 {id:'slowcookerstew',cuisine:'',tagline:'Ten minutes in the morning, dinner ready at six',art:'stew',name:'Slow-Cooker Beef Stew',emoji:'🥘',bg:'#ead2bd',cat:'Mains',diff:'Easy',time:480,serves:4,tags:['parent','onepot'],
  skills:['Using a slow cooker'],desc:'Cheap stewing beef cooked low and slow with carrots and potatoes until it falls apart. Put it on before school and work.',
  ing:[[500,'g','stewing beef, in chunks'],[2,'tbsp','plain flour'],[1,'','onion, chopped'],[3,'','carrots, in chunks'],[4,'','potatoes, in chunks'],[2,'tbsp','tomato purée'],[1,'','beef stock cube'],[400,'ml','hot water'],[1,'tsp','dried thyme'],[1,'pinch','salt and pepper']],
  steps:[
   {t:'Toss the beef in the flour with salt and pepper.',w:'The flour thickens the gravy as it cooks.'},
   {t:'Put the potatoes, carrots and onion in the slow cooker with the beef on top.',w:'Root veg take longest, so they go nearest the heat at the bottom.'},
   {t:'Mix the stock cube, purée and thyme into the hot water and pour it over.'},
   {t:'Cover and cook on Low for 8 hours or High for 4 hours. Don’t lift the lid while it cooks.'},
   {t:'Stir, check the seasoning, and serve with bread.'}]},
 {id:'fishfingertacos',cuisine:'Mexican',tagline:'Freezer fish fingers, Friday-night fun',art:'fishtacos',name:'Fish Finger Tacos',emoji:'🌮',bg:'#f9e2bd',cat:'Mains',diff:'Easy',time:20,serves:4,tags:['parent','student'],
  skills:['Quick pickling'],desc:'Crispy fish fingers in warm tortillas with crunchy slaw and a squeeze of lime. Everyone builds their own.',
  ing:[[12,'','fish fingers'],[8,'','small tortillas'],[0.25,'','red cabbage, finely shredded'],[1,'','carrot, grated'],[1,'','lime'],[3,'tbsp','mayonnaise or yoghurt'],[1,'dash','sweet chilli or hot sauce']],
  steps:[
   {t:'Cook the fish fingers in the oven or air fryer as the packet says.',timer:900},
   {t:'Mix the cabbage and carrot with the juice of half the lime and a pinch of salt.',w:'Lime and salt soften the cabbage and make it tangy, like a quick pickle.'},
   {t:'Stir the sauce into the mayo.'},
   {t:'Warm the tortillas for 30 seconds in the microwave or a dry pan, then let everyone fill their own.',timer:30}]}];
RECIPES.push(...EASY_MEALS);
for(const r of RECIPES)if(MEAL_TAGS[r.id])r.tags=MEAL_TAGS[r.id];

