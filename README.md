# FitTrack — Personal wellness tracker

A responsive, static web app for logging meals (calories and macros), activity, body measurements, sleep, steps and digestive/pain symptoms. It runs locally without an account and connects to a Supabase project for private cross-device sync. No build tooling or paid coaching service required. This is a tracker, not a medical or calorie-prescription tool.

## Update existing FitTrack (v2)

If you already deployed FitTrack v1, replace or add only these five files at the root of your existing GitHub repository: `index.html`, `styles.css`, `app.js`, `model.js`, and `catalog.js`. Keep your current `config.js` and your existing Supabase project. No new SQL or migrations are needed; the planner stores the planned/completed state within the existing food and exercise JSON records. Do not reset your database. Export a backup before updating. GitHub Pages will redeploy after committing the files.

The planner lets you move between weeks, select a day, and add/edit/delete meals by meal type and activities with sets, reps, load, optional duration and notes. Use Mark eaten / Mark done to include a planned entry in the actual log, or Undo log to move it back. Plan totals remain separate from actual intake, and completed items are not duplicated. The per-day and weekly calorie/protein/carbs/fat totals include only saved planner meals, not unrelated actual log entries. 

The food library contains sample Indian vegetarian foods with approximate recipe estimates; it is not a branded product or verified nutrient database. Use search, select a food, change servings, and correct calories/macros using actual package labels or weighed recipes before saving. Previously saved food entries appear as reusable options. Enter a new custom food manually if needed. No calorie goal, diet prescription, or exercise prescription is generated. The exercise library contains names, not medically tailored recommendations.

## 1. Run locally
Open a terminal inside this folder, then run:

```sh
python3 -m http.server 8000
```

Go to http://localhost:8000. The site uses ES modules, so do not double-click index.html. Local mode works without Supabase and stores records in your browser. No health data is preloaded. Enter your height and name in Settings and create your first check-in. Do not use local mode on a shared device if privacy is important.

## 2. Configure your Supabase project

1. Sign in at https://supabase.com/dashboard and create a project.
2. Open SQL Editor, start a new query, paste the entire contents of `supabase/schema.sql`, and run it.
3. Under Authentication, enable Email/password authentication. Keep email confirmation enabled if desired. Set the Site URL to your eventual GitHub Pages or Vercel URL, and allow that exact URL and http://localhost:8000 during development in Redirect URLs.
4. Copy the project URL and the **publishable key** (or legacy anon key) from project settings / Connect. **Never use the service_role or secret key.**
5. In FitTrack, select Settings, enter these two values, click Connect, then Create account or Sign in. Verify your email if required.
6. For device-to-device convenience, set these same two public values in `config.js` before deploying, or enter them separately on each device. The SQL row-level security (RLS) policies restrict authenticated users to their own rows. Do not disable RLS.
7. If you already logged in local mode, use “Import local records” once after signing in. The original local records are preserved and matching IDs are skipped. Cloud and local data are otherwise intentionally separate; local mode is not an offline cloud sync queue.

Supabase JS is dynamically loaded from esm.sh when you connect. Local tracking does not require this external dependency. You can elect to bundle the SDK instead for a stricter deployment. The existing project uses a pinned version. Ensure a proper HTTPS site for the cloud mode.

## 3. GitHub Pages (no hosting build cost)

1. Create a new GitHub repository. Extract the ZIP, open the fittrack folder, and upload **the files within it** (index.html, styles.css, app.js, model.js, catalog.js, config.js, .nojekyll, supabase/, tests/, package.json, README).
2. Commit to main. The optional CLI workflow:

```sh
git init
git add .
git commit -m "Initial FitTrack app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

3. GitHub repository Settings > Pages > Build and deployment > Deploy from a branch > main > /(root) > Save.
4. Open https://YOUR_USERNAME.github.io/YOUR_REPO/ after deployment. Update the Supabase Auth Site URL and redirect allowlist to that exact address (including trailing slash).
5. Never commit database exports, real health details, passwords, or private keys. The published code is public; health records must remain in Supabase with RLS or on your own device.

Alternatively use Vercel: import the repository as a static/Other project, no build command and output directory '.'; update the Supabase URL settings accordingly.

## 4. Using the app

- Overview: recent measurements, day-specific nutrition summary, weight trend, and activity.
- Food log: select a food and servings for automatic editable calories and macros, or enter custom values. Totals include only supplied values. The app does not recognise food from photos or prescribe a calorie limit.
- Weekly planner: choose dates, plan meals and gym sessions, review daily and weekly nutrition, mark entries complete, and edit plans at any time.
- Activity: record duration, effort, sets/reps/distance and optional energy estimate. These estimates are not subtracted from your food intake.
- Progress: log weight, waist, sleep, steps, bowel movements, bloating, hernia/back discomfort and notes.
- Settings: connect your database, manage account, edit profile, export JSON/CSV and optionally transfer existing local records.
- Entries can be edited and deleted. Cloud sync uses individual entry records; latest write wins for a single edited entry. Use Sync to fetch recent changes from another device.

At initial setup you can enter 171 cm in profile and 87.16 kg in a check-in if those measurements are still correct. No personal medical details or other private data are embedded in the repository.

## 5. Health and privacy

The tracker does not diagnose disease, determine a safe weight or exercise plan, or give calorie prescriptions. With a known umbilical hernia and back pain, seek medical evaluation before strenuous activity. Sudden severe abdominal pain, vomiting, discoloured/tender swelling or inability to pass gas/stool needs emergency assessment. Record symptoms without delaying care.

Supabase stores private health-related information. Operate your own project, secure your account, retain backups, review your retention/access needs, and avoid putting identifying information in exports or logs shared publicly. RLS is necessary but is not a complete healthcare-compliance or security certification. Local data and exports are not encrypted by the app, and Supabase auth uses browser-managed session storage. Never enter sensitive data on a shared or untrusted device.

## 6. Tests and limitations

```sh
npm test
```

Includes nine unit tests for BMI, log totals, sorting, escaping, public-key checking, week dates, servings and planned status. A separate optional browser smoke test is in tests/browser-smoke.cjs; install Playwright as a development dependency and run `npx playwright install chromium` followed by `node tests/browser-smoke.cjs`. Browser smoke testing was not completed in the build environment because Chromium was unavailable. No npm dependencies for local mode. The database schema must be installed in a real Supabase account; verify sign-up, save, edit, delete, sync and a two-user isolation test before using it for real private records. A hosting deployment and a live Supabase project are not included.

References:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/reference/javascript/auth-signinwithpassword
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
