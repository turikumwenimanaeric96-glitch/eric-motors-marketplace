# ERIC MOTORS & AUTO PARTS — Automotive Marketplace

Responsive multi-vendor marketplace starter for vehicles, auto parts, machinery, accessories and vehicle-rental listings. Eric Motors owns the platform; third-party sellers can be verified and approved to submit listings.

## Included
- Responsive frontend, category browsing and demo-mode search.
- Supabase Auth email/password adapter.
- Buyer profiles created automatically at registration.
- Seller submissions gated by a database-approved seller role.
- Public display of approved Supabase listings.
- Admin approve/reject/delete workflow protected by role checks and RLS.
- Supabase schema, RLS policies and listing-image storage bucket foundation.
- WhatsApp enquiries, contact details and official BE FORWARD catalogue links.
- Local demo fallback for previewing the frontend before Supabase setup.

## Configure Supabase
Edit `config.js` and set `supabaseUrl` and `supabaseAnonKey` to the project's URL and public publishable/anon key. Run `supabase/schema.sql` in the Supabase SQL Editor. Never put a `service_role` key in browser code.

New registrations start as buyers. After verifying the owner account, promote it to admin using its real Auth UUID; promote sellers only after checking them. Exact SQL and deployment steps are in `DEPLOYMENT.md`.

## Current scope and limitations
- This ZIP is a deployable starter project, not a live deployed marketplace.
- No live BE FORWARD stock, prices or photos are synchronized. The links and BFS reference `1022288` are informational; API/feed access or written permission is required for automated integration.
- Online payments are not implemented.
- The database bucket and access policies for listing photos are included, but a complete upload interface still needs implementation and testing.
- Search currently works on the demo dataset; full live database search/filter integration remains a production task.
- Privacy/Terms documents are a checklist, not legally reviewed published policies.
- JavaScript syntax checks have been run. No real Supabase, Netlify, browser end-to-end or payment-provider tests have been performed.

## Files
- `START-HERE-KINYARWANDA.md` — setup steps in Kinyarwanda.
- `DEPLOYMENT.md` — GitHub, Netlify and Supabase instructions.
- `QA-CHECKLIST.md` — acceptance tests before launch.
- `PRIVACY-TERMS-TODO.md` — legal readiness tasks.
