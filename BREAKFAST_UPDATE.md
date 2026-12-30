# FitTrack v4 — default breakfast rotation

Update your existing FitTrack v4 repository with only these three files:
- app.js
- kitchen.js
- default-breakfast.js (new)

Keep index.html, styles.css, other v4 modules, config.js and your existing Supabase database. Commit the files to main and refresh GitHub Pages. No SQL or email address is required for this feature, and no personal information is embedded.

All users see the default seven-day vegetarian breakfast rotation on empty breakfast days in Planner and Meal Calendar. It is a suggestion, not an actual food log or nutrition prescription. Use "Add next 3 weeks" to save 21 dates starting the following Monday, "Add selected week" for the current selected calendar week, or "Add breakfast" for the selected date. Confirm the batch action; existing planned AND actual breakfasts are skipped. On 30 Dec 2026 the next-three-weeks dates are 4–24 Jan 2027; on later dates the range rolls forward.

Saved meals contain editable nutrition estimates, ingredient quantities and cooking instructions. The grocery list includes saved meals only. Mark eaten manually when appropriate. No default suggestions are counted in calories or groceries until saved. Users can add other foods instead or delete the saved default food. Generic data is not an exact branded product label.

Local mode saves to the current browser. Cloud mode uses the user's authenticated Supabase session; each row is scoped to that user's ID by existing RLS. The template reads existing records before adding and ignores duplicate deterministic ID conflicts, avoiding overwriting existing templates. Other concurrent manual writes are governed by the normal app behavior.

Tests: all 21 automated tests passed, including local integration adding 21 meals and retrying without duplicates. Live Supabase and actual browser testing are still pending. This update is not published to GitHub and requires the v4 frontend files already installed.
