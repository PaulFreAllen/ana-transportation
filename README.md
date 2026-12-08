# ANA Transportation site (React + Vite + React Router)
npm install && npm run dev    # develop
npm run build                 # production build in dist/
Routes: / /about /drivers /owner-operators /contact /apply (?type=driver|owner)
Edit contact details and offers in src/config.js.
Hosting: configure an SPA fallback (all paths -> index.html).
Forms are frontend-only for Contact; the Apply form submits to the Supabase Edge Function (`supabase/functions/submit-application`).
See `.env.example` for required frontend variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and `supabase/` for database migrations and Edge Functions.
Hero photo: not included. Add your own licensed image and set it as a background in .hero in src/styles.css.
The "3 RPM" incentive is intentionally not published.
