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
- Hosting: GitHub Pages serves the `gh-pages` branch at https://printellatemplate-create.github.io/Printella-site/ (admin: `/admin.html`). The 18-check test also passed on that live address. To update the website, change the files on the `gh-pages` branch.

## Printella Community (members only, ₱149/month) — BUILT, NOT LIVE YET
Built on branch `claude/inspiring-cori-xrl5mr` (Dec 10, 2026). Not on `gh-pages` and not in the live Supabase yet.
- Website: `#community` tab. Visitors see the join page (words editable in admin > Community page). Members type their personal code (like `K7QD-2MXP-9HTA`); it is remembered on their device.
- Member area tabs: Home, Templates (Canva / Drive links, categories), Updates (news, pinned first), Videos (Google Drive links play inside the page), Community (post bar + category chips; posts wait for approval, replies show right away; 5 cute reactions: love, star, cute, aww, haha).
- Admin tabs: Community members (add → code is made; Copy message, Renew +1 month, New code, Turn off), Community posts (approve, hide, delete, reply and react as Printella, post as Printella), Community content (templates / updates / videos), Community page (all join-page words, price, perks, post categories).
- Database: the `PRINTELLA COMMUNITY` section of `supabase-setup.sql` (tables `circle_members`, `circle_items`, `circle_posts`, `circle_comments`, `circle_reactions`; functions `circle_load`, `circle_post`, `circle_comment`, `circle_react`, `circle_delete_mine`). Visitors can't read the tables at all; members only reach them through the functions, which check the code, turned-off codes and the end date. Tested on a local Postgres copy: all security checks passed.
- Profile pictures: members upload a photo (made 160px square, stored in `circle_members.avatar`) or pick one of 8 ready cute avatars (`preset:bunny`, kitty, bear, chick, cloud, berry, flower, froggy). Admin can remove a picture.
- Device lock: each code works on `max_devices` (default 2) of the member's own browsers (`circle_devices`, random id saved in the browser as `printella-device`). Admin: "Reset devices" (also done by "New code").
- Members can delete only their own posts and replies (checked in the database). Admin can hide or delete anything.
- Demo mode (no Supabase config) has sample members; try code `DEMO-CODE-2026`.

### To go live (only when the owner says so)
1. Apply the Community section of `supabase-setup.sql` to the live project (Supabase MCP `apply_migration`).
2. Copy `index.html`, `admin.html`, `printella-data.js` to the `gh-pages` branch.
3. In admin, check the Community page words, then add the first members.

## Still to do
- Nothing required. Optional: leaked password protection (needs a paid Supabase plan).
