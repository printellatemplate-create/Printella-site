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

## Status (checked 2026-12-05)
- Supabase is working end to end. A browser test against the live project passed 18 of 18 checks: the public site loads data, visitors can post notes, and the admin panel logs in, uploads files and pictures, adds and deletes templates, and saves settings. Visitors can't change anything, upload files or sign up. All test data was removed afterwards.
- Supabase Auth: Site URL is `https://printellatemplate-create.github.io/Printella-site/`, and password reset links can only go to that site. New sign-ups are turned off, because only the admin needs an account.
- Leaked password protection needs a paid Supabase plan, so it is off.
- Hosting: `.github/workflows/pages.yml` publishes the site to GitHub Pages on every push.

## Still to do
- Turn on GitHub Pages once (GitHub only lets the repo owner do this): repo Settings → Pages → Source: **GitHub Actions**. Then re-run the "Publish website" workflow from the Actions tab. The site will be at https://printellatemplate-create.github.io/Printella-site/
