# ERIC MOTORS — production launch runbook

This project is prepared for deployment, but the owner's external accounts and credentials are required to activate production services. No credentials are embedded in this ZIP.

## A. Deploy to Netlify from GitHub
1. Extract this ZIP. Upload the contents of the `eric-motors` folder (not the ZIP file) to a new GitHub repository named `eric-motors-marketplace`.
2. In Netlify choose **Add new site → Import an existing project**, connect GitHub and select the repository.
3. Build command: leave empty. Publish directory: `.`
4. Deploy and note the public Netlify URL.
5. Add your final custom domain only after verifying the site and contact details.

## B. Create and configure Supabase
1. Create a Supabase project.
2. Open **SQL Editor** and run the complete `supabase/schema.sql` file.
3. In Authentication enable email/password. Configure Site URL and Redirect URLs to include your Netlify domain.
4. Copy the Project URL and publishable/anon key from Project Settings → API.
5. Edit `config.js`; paste the URL into `supabaseUrl` and the public key into `supabaseAnonKey`.
6. Redeploy the site.
7. Register the owner's account through the website. Confirm the email if email confirmation is enabled.
8. In Supabase → Authentication → Users, copy the owner's UUID. In SQL Editor run this command with the real UUID:

   `update public.profiles set role = 'admin' where id = 'PASTE_OWNER_UUID_HERE';`

9. Seller accounts start as buyers. Verify a seller first, then promote that account using its verified UUID:

   `update public.profiles set role = 'seller' where id = 'PASTE_SELLER_UUID_HERE';`

10. The admin signs in on the website and opens Admin to approve, reject or delete listings. Only approved listings are public.

## C. Production acceptance tests
Use separate accounts and test all of these before launch:
- Visitor can browse/search approved listings but cannot see pending listings.
- Buyer can register, sign in and sign out; buyer cannot submit a listing until promoted.
- Approved seller can submit a listing; new listing is pending and invisible publicly.
- Admin can see pending listings and approve/reject/delete them.
- Seller cannot moderate another seller's listing or change their own role.
- Image uploads are limited to the user's own storage folder and allowed image types/size.
- WhatsApp contact number, email, country/currency labels and legal pages are correct.

## D. BE FORWARD stock integration
Current integration is by official catalogue links only. No live inventory, price or photo feed is included. Request an approved API/feed and integration terms from BE FORWARD before automating synchronization. Do not scrape protected inventory pages or claim live stock is available without a supported feed. BFS reference ID `1022288` is displayed as a supporter reference only.

## E. Payments and legal readiness
No online payment processing is enabled. Do not collect card details in this website. Before accepting deposits or payments, select a payment provider that supports the business entity and countries served, complete its verification, and implement its hosted checkout/webhook securely. Publish reviewed Privacy Policy, Terms of Use, seller rules, refund/dispute process and data-retention details. Verify seller identity and ownership/authority to advertise vehicles and parts.

## What cannot be completed from this ZIP alone
A real deployment, database creation, domain purchase, email verification, seller/admin approval, live BE FORWARD feed and payment activation each require owner-controlled third-party accounts, permissions or credentials. The project includes the implementation foundation and exact setup steps; those external actions must be performed in the owner's accounts and then tested.
