# Pre-launch QA checklist

Do not announce the marketplace as fully operational until every applicable item below has been tested on the deployed site.

## Deployment and configuration
- [ ] GitHub repository contains the project files at repository root.
- [ ] Netlify publish directory is `.` and deployment succeeds.
- [ ] HTTPS works and custom domain (if any) resolves.
- [ ] Supabase URL and public anon/publishable key are set in `config.js`.
- [ ] Supabase SQL schema ran successfully; Auth redirect URLs match the deployed domain.

## Roles and access
- [ ] Buyer can register, verify email, sign in and sign out.
- [ ] Buyer cannot create listings until promoted to seller.
- [ ] Seller can submit a listing; it starts as pending.
- [ ] Pending/rejected listings are not visible to public visitors.
- [ ] Seller cannot approve listings or change their own role.
- [ ] Admin can approve, reject and delete listings.
- [ ] A non-admin cannot access the admin moderation view or mutate listing status.

## Marketplace
- [ ] Approved listings load from Supabase; empty database shows an empty state, not demo examples.
- [ ] Search and category filters are tested against live records.
- [ ] Seller phone numbers and WhatsApp links are correct.
- [ ] Prices, currency, year, location and listing details display correctly.
- [ ] Listing image upload and image access are implemented and tested before accepting seller photos.
- [ ] Sold/archived listings are handled as intended.

## Business, legal and trust
- [ ] Business contact details are correct.
- [ ] Seller identity and authority to advertise are checked.
- [ ] Privacy Policy, Terms, seller rules and dispute/refund process are published and reviewed.
- [ ] No card or payment details are collected by this static frontend.
- [ ] BE FORWARD relationship wording is accurate; no live inventory claim without approved feed/API.

## Important current limitations
- Online payments are not implemented.
- Automated BE FORWARD inventory synchronization is not implemented.
- Full image upload interface is not implemented (the SQL bucket/policies are a foundation only).
- No real deployment or end-to-end Supabase test has been performed as part of this ZIP build.
