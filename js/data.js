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
