# Printella: notes for the next session

## Files
- `index.html`: the public website
- `admin.html`: the admin panel (log in with the admin email)
- `printella-data.js`: shared data code (Supabase, or demo mode when not configured)
- `supabase-config.js`: Supabase URL, publishable key and admin email (already filled in)
- `supabase-setup.sql`: the full database setup (safe to run again)

## Supabase
- Project: `printella` (ref `isqsosarngggrvmuregz`), region ap-southeast-1, free plan
- URL: https://isqsosarngggrvmuregz.supabase.co
- Tables: `templates`, `finds`, `notes`, `faqs`, `settings` (one row, id `site`, `data` jsonb holds links, payment methods, announcement and the website words under `content`), `admins`
- Admin check: `private.is_admin()` compares the login email with the `admins` table
- Storage bucket: `printella` (public read; only admins can upload)
- Admin user `printellatemplate@gmail.com` exists in Authentication → Users. The password is not stored here: it was given in chat, or reset it in the Supabase dashboard.

## What the admin panel edits
Templates (link, file upload, preview image, price, featured, hidden), Printella Finds, thank-you notes,
FAQ, website words (titles, intros, the 4 buying steps, footer tagline), announcement, Messenger and
Facebook links, payment accounts and QR codes.

## Still to do
- Host the folder (for example Netlify: drag the folder onto app.netlify.com/drop while logged in).
- In Supabase → Authentication → URL Configuration, set Site URL to the hosted address.
- Test logging in at `your-address/admin.html`, and test saving a change.
