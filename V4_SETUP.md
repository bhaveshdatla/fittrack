# FitTrack v4 — Indian vegetarian recipe and meal planner

## Update your existing GitHub Pages app (recommended)
1. Export your data in FitTrack Settings and back up your current repository.
2. In your existing Supabase SQL Editor, run `supabase/v4_migration.sql`. It changes only the allowed entry kinds in the existing table (adds ingredient and recipe); RLS and existing records remain intact. New projects can run `supabase/schema.sql` instead.
3. Upload the following nine root files from this package to your existing GitHub repository, replacing older versions where relevant: `index.html`, `styles.css`, `app.js`, `model.js`, `catalog.js`, `ingredients.js`, `starter-recipes.js`, `kitchen-model.js`, `kitchen.js`.
4. **Do not replace your existing config.js** or change your Supabase project. The package omits credentials intentionally. Commit to main and wait for GitHub Pages.
5. Open your app, sign in and tap Sync.

For a fresh local installation only: create `config.js` containing `window.FITTRACK_CONFIG = { supabaseUrl: "", supabaseKey: "" };`, start `python3 -m http.server 8000` and open localhost:8000. The site requires an HTTP/HTTPS origin, not a file:// URL.

## What is new
- Neutral charcoal typography and indigo accents; mobile navigation has two rows of tabs.
- Search 251 generic Indian vegetarian ingredients across eight categories, including dry/boiled foods, vegetables, dairy, oils, spices and prepared foods. These are rounded illustrative estimates, not an audited nutrition dataset. Add actual package nutrition for individual branded products. Brand shortcuts are empty label-entry forms, not guessed values. Milky Mist, Yoga Bar, Nutrela, Amul and more are supported as user-defined label entries.
- Recipe Maker: select ingredients, weigh in grams or millilitres, adjust servings, add cooking instructions and measured final cooked yield. Nutrition updates as the ingredient amounts change. The recipe library has 30 editable sample recipes. Save a copy to customize a starter. You can save custom recipes, edit, duplicate and favourite them.
- Meal Calendar: month/week views, select a date, pick a recipe, add meals to the plan, view cooking instructions, mark food eaten, and copy the prior week into an empty week. A planned item becomes an actual log only on Mark eaten. The calendar and existing weekly planner share records.
- Grocery list: aggregates ingredients for the selected week's planned meals. The ingredient quantities are saved as snapshots scaled to the chosen serving size; the app does not convert dry and cooked quantities into one another. Add oil, spices and other ingredients explicitly in recipes. Water can appear as an ingredient. For meals logged without ingredient details, no grocery amount is invented. Grocery checkmarks are temporary.
- Dashboard: enter age, height, sex used by the equation, usual activity multiplier and latest weight; estimate resting energy via rounded Mifflin-St Jeor and estimated maintenance via activity multiplier. Set optional clinician-approved calorie, protein, carb, fat, fibre and activity goals. A reference BMI converts to weight at your height; BMI does not prescribe calorie requirements. No automatic deficit or burn target, no exercise calorie subtraction and no automatic strenuous workout recommendation. Estimates are intended for adults, not pregnant/breastfeeding people or medical prescriptions. With a hernia or back pain, use only activity cleared by your clinician.
- Existing food log, gym planner, progress, symptoms, profile and database settings remain. Apple Health integration is excluded. If you had separately deployed the earlier optional Apple Health SQL, revoke any active shortcut key in that older app before upgrading; this package does not install or remove those database functions, and preserves old records without displaying them in check-in history.

## Recipe logging and label accuracy
Choose a saved recipe in the food diary/calendar. The recipe portion is one serving; use quantity 0.5 or 2 for half/double. Once a recipe has a measured final cooked weight, another option lets you log multiples of 100 g cooked recipe. Ingredient entries use multiples of 100 g or ml (e.g. 0.75 = 75 g). Recipe Maker itself accepts actual grams/ml. Calorie and macro fields are filled automatically and can be adjusted. For grocery quantities, always reselect the recipe and serving size rather than just modifying the free-text portion. Historical logs retain ingredient/nutrition snapshots when a recipe is edited later.

A short ingredient list cannot represent every Indian ingredient, brand or regional preparation. Use the custom label editor to add a missing item. Product-specific numbers, cooking oil and raw/cooked conversions materially affect nutrition results. Unknown fibre in a custom item stays unknown in recipe calculations. Compare generic values with your reliable label or recipe source before using them.

## Verification
Run `npm test` in the package root (Node 20+). 17 tests cover BMI, dates, food totals, escaping, energy estimates, recipe arithmetic/missing nutrition and yield, ingredient catalog, grocery grouping, render smoke tests of every route. The browser test is optional; it was not run in this environment because a Chromium executable was unavailable. The SQL migration has not been executed in the user's live Supabase account; verify sign-in, recipe/ingredient save, plan, mark eaten, sync, and another-account isolation before relying on cloud storage.

References for energy estimation: https://pubmed.ncbi.nlm.nih.gov/2305711/ and https://www.niddk.nih.gov/bwp. ; BMI: https://www.cdc.gov/bmi/about/
