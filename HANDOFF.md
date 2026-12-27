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

## Visitor extras (Customize menu on the website)
- Falling designs: 26 choices (the `FALLS` list in `index.html`; drawings are the `f-…` SVG symbols near the top).
- Cozy music: 20 songs made live in the browser with Web Audio (the `SONGS` list in `index.html`); added 2026-12-07: Hot cocoa jazz, Cloud nap, Tea garden, Firefly night, Forest stream, Café bossa, Sleepy lullaby, Crafting time, Rainy lofi, Cozy Christmas (new sounds: rhodes, flute, harp, vibes, crickets, stream, sleigh bells), so there are no audio files. Off by default, with an on/off switch, a volume slider and a floating music button to stop it. Browsers only allow sound after a tap, so a saved song starts on the visitor's first tap.
- Moving banner: edited in admin → Moving banner tab (show/hide, little tag, messages one per line, scroll or slide, speed, link). Saved in `settings.data.banner`. Shown by default with two sample messages until it is saved.
- Thank-you notes: no names. Visitors pick a card style (washi paper, sticky note, love letter, cloud, hearts, starry) and see a live preview. Saved in the `notes.style` column.
- Music: each song plays through its own channel, so switching songs cuts the old one at once.

## Home extras (added 2026-12-05)
- Home page: seasonal greeting, countdown, freebie of the week, "New!" ribbons (templates added in the last 7 days), recently viewed, template poll, customer photo wall.
- Admin: **Home extras** tab (countdown, freebie, poll; settings keys `countdown`, `freebie`, `poll`) and **Customer photos** tab (`photos` table). The template "Category" field drives the category bubbles.
- Poll votes go to `poll_votes` (visitors can only insert); totals come from the `poll_counts(p)` function. "Start a new poll" gives the poll a new id, so votes restart at 0.
- Customize: font style (10 sets, changes headings and normal text), 16 background patterns, buddy mascot, night mode, music (all saved in the visitor's browser). Cursor shapes, click sounds, sticker mode and the Home category bubbles were removed on request; the Templates page still has category buttons.
- Thank-you notes ask for an @username (letters, numbers, dots, underscores), saved in `notes.name`.
- Categories: edited in admin → Categories tab (add, rename, reorder, delete). Changes save by themselves. Saved in `settings.data.categories`; a template's `kind` holds the category id. The Templates page shows a button for every category (empty ones say "coming soon").
- Buddy: 12 mascots; tapping one shows affirmations, small-business encouragement and self-care reminders (the `BUB_MSGS` list in `index.html`).
- Banner designs: the `BANNER_DESIGNS` list in `printella-data.js`, picked in admin (saved as `banner.design`).
- Greeting: edited in admin → Home extras → Greeting (show/hide, morning/afternoon/evening/late-night text, an extra message, and holiday greetings with start/end dates that repeat every year). Saved in `settings.data.greeting`; `renderGreeting()` in `index.html` picks the text by the visitor's own clock.
- Visitors: each visit is one anonymous row in `visits` (random browser id, where they came from, phone/tablet/computer), counted once per browser tab. Visitors can only insert; the admin reads totals through `visit_stats()` (Manila dates). Admin → Visitors tab. The admin's own browser stops being counted after logging in once (`localStorage printella-is-admin`). Sharing a link with `?from=Name` labels the source.

## Shop tools (added 2026-12-05)
- **Sale price:** `templates.sale_price` (empty = no sale). Cards show the old price crossed out and a "₱X off" tag; Buy now charges the sale price.
- **Popular ribbon:** each Download/Buy tap adds a row to `template_views` (visitors can only insert). `popular_templates()` returns unique viewers per template for 60 days. The top 3 with 3 or more get the ribbon. Admin → Visitors shows the most viewed.
- **Orders:** admin → Orders tab (`orders` table, admin only). Buyers use "Check my order" on Home, which calls `order_lookup(u)` and only returns orders for that exact username.
- **Reviews:** visitors post to `reviews` (always saved hidden). Admin → Reviews → Approve. Stars show on template cards.
- **Mailing list:** `subscribers` (visitors insert only), admin → Mailing list (Copy all / Remove).
- **Shop tools tab:** shop status (open/busy/break), promo codes, bundle deals, and on/off switches for Popular, Template of the day, How to order, Reviews, Check my order and Join our list. Saved in `settings.data.shop`, `promos` and `bundles`.
- **Printing tips:** admin → Printing tips (`settings.data.tips`), shown at `#tips` in the menu.
- **Category groups (added 2026-12-05):** a category can have `parent` = the id of a main category (one level only). Admin → Categories: "Put under" on each row, and "As a main category / Under …" when adding. The website's Templates page shows only main categories (with ▾ when they have sub-categories); tapping one opens a second row with "All <main>" and its sub-categories. A main category shows its own templates plus its sub-categories' templates. Hiding a main category also hides its sub-categories and their templates. The template Category list groups sub-categories under their main category.
- **Categories:** each main category and sub-category has a Delete button (tap twice). Deleting a sub-category moves its templates to its main category; deleting a main category turns its sub-categories into main categories and leaves its own templates with no category (still shown under All kinds). The eye button hides instead of deleting.

## Personalize requests (added 2026-12-05)
- Website: a small "✨ Personalize" button at the end of the menu (also on the Templates page and in the footer) opens a form: product, what they want, pieces, date needed, and their Facebook/Messenger link. `facebook.com/…` and `m.me/…` links get `https://` added.
- Saved to `custom_requests` (visitors can only insert, always as status `new`; they can't read). One request per minute per browser, plus a hidden honeypot field.
- Admin → **Personalize** tab: "Message them" opens their link, status New / Talking / Done, delete. The tab number counts New ones.

## Visitor location (added 2026-12-05)
- Each visit looks up an approximate location in the visitor's browser (get.geojs.io, then ipapi.co if that fails, 3 s limit each) and saves `country`, `region`, `city` in `visits`. The IP is never saved. If both fail, the visit is still counted without a location.
- Admin → Visitors shows "📍 Countries" and "📍 Cities & provinces" for the last 30 days (per visitor). The Terms & privacy page says this.
- The ✨ Personalize button was removed from the menu and the footer; the form opens from the Templates page link only.

## Your own visits (added 2026-12-05)
- Visits from the owner's devices are saved with `visits.is_owner = true` and shown in admin → Visitors → "Your own visits". All other numbers (cards, chart, sources, devices, locations) are customers only.
- A browser is the owner's when localStorage `printella-is-admin` is `1`: set when logging in to admin (unless "Unmark this device" was used, which sets `printella-not-mine`), by the admin "Mark this device as mine" button, or by opening the website with `?thisisme=printella` (for the Facebook/Messenger in-app browsers).
- Marking a device from admin also moves that browser's past visits (same `printella-vid`) to "Your own visits".

## Email campaigns (added 2026-12-05)
- Resend: domain `printellatemplate.site` verified (Tokyo region, DNS added automatically in Vercel). Sender: `Printella <hello@printellatemplate.site>`; replies go to the admin's email. The API key is the Supabase secret `RESEND_API_KEY` (never in the repo).
- Supabase Edge Function `send-email` (verify_jwt off; it checks the admin login itself): actions `status`, `test` (to the admin's email), `send` (campaign id; batches of 50, skips people who already got it, marks the campaign `sent` or `partial`). `?u=<unsub_token>` unsubscribes (link in every email plus List-Unsubscribe headers). Get its code with the Supabase dashboard or `get_edge_function`.
- Layout: `printella-email.js` (`buildEmail(data, templates)`), the 3D mint design. `{{UNSUB_URL}}` is filled per subscriber.
- Admin → 📧 Email: editor, phone/computer preview, Save draft, Send me a test, Send to all (tap twice), list of drafts/sent with "Use again" and "Send to the rest". Admin → Mailing list shows unsubscribed people.
- Home "Join our list" now takes emails only (no duplicates). It is turned on/off in Shop tools (`shop.joinShow`).
- Resend free plan limits apply (about 100 emails a day); a bigger send stops at the limit and can be finished later with "Send to the rest".

## Downloads in Visitors (added 2026-12-05)
- Tapping Download or Buy now saves a `template_views` row with `action` = `download` or `buy` (once per template per page load; the owner's devices are skipped).
- Admin → Visitors → "What customers download": totals, most downloaded, most Buy now taps, and the latest 25 taps with place and device (`download_stats()`, admin only, last 30 days, owner devices left out).

## Printella Finds categories (added 2026-12-05)
- Each find has a `finds.category` (text, the category name). Admin → Printella Finds → **Finds categories** box: add, rename, reorder (↑ ↓), delete, and pick an icon or upload a picture. Renaming moves its items to the new name; deleting leaves them with no category.
- Saved in `settings.data.findCats` as `[{name, icon, image}]` (separate from the template `categories`). Icons are `CAT_ICONS` in `printella-data.js` and use the theme colors.
- Website Finds page: a button with an icon (or picture) for each category that has items, plus All and Others.
- **Perfect for:** the find's `note` field (admin label "Perfect for") shows on each card in a "Perfect for" box. Uses separated by commas become little tags (`perfectForParts()` / `perfectForHtml()` in `printella-data.js`: commas, • bullets, / slashes and new lines all split; a long sentence stays a sentence). On the website it is a small "♡ Perfect for" button that opens the tags when tapped (a <details>, no arrow). The admin form shows a live preview (opened) under the box. On/off: one master switch at the top of the Printella Finds tab (`settings.data.perfectForShow`) and a switch on each item (`finds.show_for`, default on).

## Status (checked 2026-12-05)
- Supabase is working end to end. A browser test against the live project passed 18 of 18 checks: the public site loads data, visitors can post notes, and the admin panel logs in, uploads files and pictures, adds and deletes templates, and saves settings. Visitors can't change anything, upload files or sign up. All test data was removed afterwards.
- Supabase Auth: Site URL is `https://printellatemplate-create.github.io/Printella-site/`, and password reset links can only go to that site. New sign-ups are turned off, because only the admin needs an account.
- Leaked password protection needs a paid Supabase plan, so it is off.
- Hosting: GitHub Pages serves the `gh-pages` branch at https://printellatemplate-create.github.io/Printella-site/ (admin: `/admin.html`). The 18-check test also passed on that live address. To update the website, change the files on the `gh-pages` branch.

## Planner (December 2026)
- Free private planner for small-business printers at `#planner` (calendar, plans with customer, pieces, work day, deadline, status, price, paid, notes, color, "Add to my phone calendar" .ics download).
- Hidden from customers until admin > 🗓️ Planner codes > "Show the Planner on my website" is on (`settings.planner.show`). The owner's own devices (`printella-is-admin`) can always preview it.
- Visitors choose a username on the Planner page (`planner_request`), then message the shop. Requests show in admin > Planner codes > Waiting for a code for 1 hour; after that the username is free again. Admin taps ✨ Make code (`PLAN-XXXX-XXXX`, random, no look-alike letters; the Messenger message is copied). Admin can also make a code directly, copy it, email it if an email is stored (send-email action `planner_code`), turn it off, make a new code, or delete (deletes their plans).
- Plans live in `planner_items`, which nobody reads directly: only `planner_open/save/delete(code, ...)` functions. Admin only sees counts (`planner_counts`). Wrong codes are rate limited (`private.planner_attempts`).
- The email function source is kept in `supabase/functions/send-email/index.ts` (the Resend key is only in Supabase secrets).

## Seasonal themes (added 2026-12-27)
- The Christmas themes tab is now **🎨 Seasonal themes**, grouped by season. New Year: `nyemidnight`, `nyechampagne`, `nyeconfetti`. Valentine's: `valsweet`, `valrose`, `valletter`.
- Same `XMAS_THEMES` list, with `season` and `shape` (star or heart lights and ornaments). `THEME_SEASONS` holds each season's banner words. In admin, picking a theme from another season swaps the banner words; `?theme=<id>` previews use the season's words when the saved theme is from another season.
- New Year and Valentine's banners are drawn scenes in `printella-scenes.js` (canvas fireworks over a town; an SVG couple sitting on the banner card), set by `scene` in each theme. They only show while the holiday banner is on. Visitors with reduced motion get a still picture.

## Christmas themes (added 2026-12-07)
- Admin → **🎄 Christmas themes** tab: on/off switch, 10 themes (Classic Christmas, Candy Cane, Winter Wonderland, Gold & Ivory, Pink Christmas, Gingerbread House, Paskong Pinoy, Silent Night, Evergreen Plaid, Santa's Workshop), Christmas banner text and button, extras, and an optional "turn off by itself" date. Saved in `settings.data.theme`.
- Each theme is a full set: website colors (shown first; visitors can still pick any color, plus a "Christmas colors" swatch at the start of the Color list to go back; saved in localStorage `printella-xcolor`, separate from their normal color), buttons, a big Christmas banner with hanging ornaments at the top of Home, twinkling lights under the menu, a small icon beside section titles, the moving banner colors (switchable) and falling snow/Christmas drawings for visitors who haven't picked their own.
- Themes live in `XMAS_THEMES` in `printella-data.js`; `themeCss()` makes the CSS and `themeActive()` checks on/until.
- Preview any theme without saving: open the website with `?theme=<id>` (`?theme=off` = no theme). The admin's Preview button does this.

## Template sets, cart, Wise and order approval (added 2026-12-07)
- **Templates:** `price_usd` / `sale_usd` (dollar prices for payment methods in US dollars), `gallery` (extra sample pictures; the cover is `image`), `items` (`[{id,name,price,usd,image}]`) and `sell_items` (items sold one by one). Admin → Templates form: "Sample pictures (swipe slides)" and "Set: sell items one by one too" (`window.TX` in `admin.html`).
- **Private files:** paid templates keep `templates.link` empty. Their links live in `template_files` (admin only): `set_link` (whole template/set) and `item_links` (`{itemId: link}`). Files uploaded for paid templates go to the private bucket `paid-files` and are saved as `paid-files:<path>`. A second link per template/item (`set_link2`, `item_links2`, shown as "PDF link" in admin) is emailed next to the first; uploads for paid templates fill the PDF link. The approved-order email wording is editable in admin (Orders tab) and saved as `settings.deliveryEmail` {subject,title,message,note} with `{name}`/`{total}` placeholders.
- **Website:** cards with more than one picture swipe; "See the set" opens the set window (whole set or single items, add to cart). Cart in localStorage `printella-cart`, Cart button in the header. Checkout: payment method (hidden ones skipped; currency per method), name, email, reference no., receipt (private bucket `receipts`, buyers can only upload), optional promo code.
- **Orders:** `place_order(...)` (security definer) works out the prices from the templates, never from the browser; max 5 orders per email per hour. New `orders` columns: email, items, total, currency, method, reference, receipt, promo, source (`web`/`admin`), delivered_at; status can be `rejected`.
- **Admin → Orders:** Waiting / Sent / Rejected / All. View receipt (10-minute link), ✓ Approve & send (tap twice: send-email action `deliver` emails the links; uploaded files as 7-day download links), Reject (action `reject`, emails the buyer an optional reason), Send email again. Deleting an order deletes its receipt.
- **Automatic dollar prices:** `settings.data.usdRate` = `{rate, auto, at}` (pesos for 1 US dollar). A template or item without its own dollar price uses the peso price ÷ rate, rounded up to the cent (`toUsd()` in `printella-data.js`, same rule in `place_order`). With auto on, opening the admin panel refreshes the rate if it is older than 12 hours (`fetchUsdRate()`: jsDelivr currency-api, then currency-api.pages.dev, then open.er-api.com). Admin → Home, payment & links → Dollar prices.
- **Payment accounts:** 4 boxes (GCash, Maya, MariBank, Wise), each with "Buyers pay in" (₱ or $) and "Don't show this one". Wise starts hidden until filled in and saved.
- Testing tip: Resend accepts `delivered@resend.dev` as a test recipient.

## Updating without interrupting visitors (added 2026-12-06)
- **Never empties the page:** if the database can't be read for a moment (an update, a migration, a slow connection), `watch()` and `watchSettings()` in `printella-data.js` keep the last good data on screen and try again by themselves (2 s, 4 s, … up to 30 s). A list that suddenly comes back empty is checked twice more before it is believed. Nothing redraws if nothing changed.
- **Browser copy:** the website keeps a copy of the last settings and public lists in localStorage (`printella-cache-*`), so someone who opens the site during an update still sees templates, finds, the Planner button, theme and words instead of the defaults.
- **Database code:** `connect()` tries the Supabase code 4 times (jsDelivr, then esm.sh) before falling back to the sample website.
- **Planner:** anyone with a saved planner code keeps the Planner even if the Planner switch or settings say otherwise. Saving, deleting and receipts try again by themselves up to 4 times ("Saving… the website is updating").
- **Reconnecting note:** after 3 s of failed reads a small dark note shows at the bottom ("Updating… reconnecting by itself. Your work is safe."), then "✓ All set" when it works again (`Printella.onStatus`).
- **New version:** every 3 minutes (and when the tab comes back) the page checks whether `index.html` changed on GitHub Pages. If so, it offers a Refresh button. It never reloads by itself (`Printella.watchNewVersion`).
- **Admin → 🛠️ Updating notice** (`settings.data.maintenance` = {on, full, title, text}): a notice bar at the top of the website. With "Full page", people who OPEN the site while it's on get a Google-style "503. We're updating the website" page; people already on the site, the owner's devices and planner users never get it. Turning it off removes the full page by itself.
- **How to update safely:** (1) for big changes, turn on the Updating notice first; (2) database changes should only add things (add columns/functions; drop and re-create a policy in the same migration); (3) whenever `printella-data.js` changes, bump `?v=` in BOTH `index.html` and `admin.html` so no one gets an old copy with the new page; (4) turn the notice off when done.

## Tool use in Visitors (added 2026-12-06)
- Opening the **Vinyl Decal Calculator** or the **Planner** saves one anonymous row in `tool_uses` (random browser id, Phone/Tablet/Computer, seconds, `used`, `is_owner`). Nobody reads the table directly: the website calls `tool_ping(...)` (security definer; seconds only grow, never past the real time since the row was made + 1 min; only the same browser can update its row, within 12 hours) and the admin reads `tool_stats()` (admin only).
- Time only counts while the tab is in view and the visitor did something in the last 2 minutes. `used` = they typed or tapped inside the tool. Code: `toolTrack()` near the router in `index.html`, `toolPing()` (fetch with keepalive, so it arrives when the tab closes) in `printella-data.js`.
- Admin → Visitors → "🧮 Who uses your tools": pick the tool and Today / 7 days / 30 days / All time; opened, really used, average and middle time, total and longest time, people per day (14 days), latest 25 uses with device and place. Owner devices are left out and shown as a count.
- On request, this is not mentioned on the Terms & privacy page. To track another page, add its route to `TOOL_ROUTES` in `index.html` and to the `tool in (...)` check in `tool_uses` and `tool_ping`.

## Still to do
- Nothing required. Optional: leaked password protection (needs a paid Supabase plan).

## Video tutorials, picture zoom, Free/Paid list, refresh (added 2026-12-09)
- `templates.video` (text): a Google Drive or YouTube link set in admin → Templates ("Video tutorial link"). Free and paid. The website shows "▶ How to make it" on the card and in the template window; Drive/YouTube links play in a window (`vidEmbed()` in `index.html`), other links open in a new tab. Drive videos need sharing "Anyone with the link".
- Website: tapping a template picture (one picture or the drawing) opens the template window instead of nothing; tapping the big picture there opens a full-screen zoom (tap to zoom in/out, drag/scroll to move, arrows for more pictures). Extra pictures ("Sample pictures") work for free templates too.
- Admin → Templates list is split into "Free templates" and "Paid templates".
- Refresh keeps the page: the website saves the current page in sessionStorage (`printella-route`) and restores it if a reload lost the `#page` part (in-app browsers); admin remembers its tab (`printella-admin-tab`).
- **Automatic banner (2026-12-09):** admin → Moving banner → "✨ Automatic: new paid templates" (`settings.data.banner.auto` = {on, days, label, text, keep}; on by default). Paid templates added in the last N days (newest 3) show in the moving banner with their own `#t-<id>` link, using the message with `{name}`; `keep` also shows the owner's own messages after them. With none new, the banner uses the owner's messages as before. Code: `tickerBanner()` in `index.html`.
- **Header (2026-12-09, widened 2026-12-16):** up to 1300px wide (was 1120px; changed so the longer menu with "Handmade by Printella" never pushes Customize to a second row) (phones, iPads) the menu has its own row so Customize stays at the top right; `czFit()` keeps the Customize panel inside the screen.
- **Picture protection (2026-12-09):** template pictures (cards, template window, zoom) have no long-press/right-click save menu, no dragging, and blur when the page loses focus, is hidden, or Print Screen / Cmd+Shift is pressed. Websites can't fully block screenshots. A watermark overlay was tried and removed on request (the pictures already have the owner's own watermark).
- Free template window shows only Download (no Keep shopping / Go to cart).
- **Paid categories (2026-12-09):** a category with `paid: true` in `settings.data.categories` belongs to paid templates. Admin → Categories has "Free template categories" / "Paid template categories" buttons (same editing for each). The template form's Category list follows the price (free list at ₱0, paid list above 0). Website: tapping Paid shows "All paid" plus the paid main categories (sub-categories work the same); Free keeps its own list and still opens on its first category.
- **No sample-banner flash (2026-12-09):** the website starts from this browser's copy of the settings (`Printella.cachedSettings()`), and the moving banner stays hidden until the real settings and templates have loaded (`settingsReady`, `tplReady` in `index.html`). Before, the green sample "Coming soon" banner showed while the database was read.
- **Steady banner on refresh (2026-12-09):** after each render the moving banner saves a snapshot in localStorage `printella-tk` (colors, tag, items). A small script in `<head>` adds `tk-on` to `<html>` and the banner colors, and a script right after the banner markup fills it, so the banner shows from the first paint. The page also starts from cached templates (`Printella.cachedList('templates')`). The main code takes over once the real data loads (`.tk-live`).
- **Video upload (2026-12-09):** admin → Templates → Video tutorial has "⬆️ Upload video" (MP4/WebM/MOV, up to 50 MB, the bucket limit) next to the link box; it uploads to `printella/videos/` and fills the `video` field. The website plays uploaded files with a `<video>` player (`isVidFile()`), Drive/YouTube links in an iframe. Uploaded videos use Supabase Storage and bandwidth (free plan limits), so long videos are better on Google Drive.
- **Buyers-only tutorial video (2026-12-09):** for a paid template, admin → Templates shows "🔒 Full tutorial video (buyers only)" (`#tvPrivBox`, saved in private `template_files.video`, upload goes to the private `paid-files` bucket). The approved-order email adds a "▶ Tutorial" button (signed link, 30 days for uploads). The public `templates.video` becomes an optional "Preview video" (website button "▶ Watch preview"). Free templates keep one public tutorial video. Edge function `send-email` v11 deployed.

## Printella Community (members only, ₱149/month) (added 2026-12-10, LIVE)
Went live Dec 10, 2026 (Supabase migration `printella_community` + gh-pages). In code the member-code formatter is `memberCode` (the planner already uses `normCode`). Nav links are a little tighter on wide screens (`@media (min-width:1000px)`) so the extra Community link still fits on one line.
- Website: `#community` tab. Visitors see the join page (words editable in admin > Community page). Members type their personal code (like `K7QD-2MXP-9HTA`); it is remembered on their device.
- Member area tabs: Home, Templates (Canva / Drive links, categories), Updates (news, pinned first), Videos (Google Drive links play inside the page), Community (post bar + category chips; posts wait for approval, replies show right away; 5 cute reactions: love, star, cute, aww, haha).
- Admin tabs: Community members (add → code is made; Copy message, Renew +1 month, New code, Turn off), Community posts (approve, hide, delete, reply and react as Printella, post as Printella), Community content (templates / updates / videos), Community page (all join-page words, price, perks, post categories).
- Database: the `PRINTELLA COMMUNITY` section of `supabase-setup.sql` (tables `circle_members`, `circle_items`, `circle_posts`, `circle_comments`, `circle_reactions`; functions `circle_load`, `circle_post`, `circle_comment`, `circle_react`, `circle_delete_mine`). Visitors can't read the tables at all; members only reach them through the functions, which check the code, turned-off codes and the end date. Tested on a local Postgres copy: all security checks passed.
- Profile pictures: members upload a photo (made 160px square, stored in `circle_members.avatar`) or pick one of 8 ready cute avatars (`preset:bunny`, kitty, bear, chick, cloud, berry, flower, froggy). Admin can remove a picture.
- Device lock: each code works on `max_devices` (default 2) of the member's own browsers (`circle_devices`, random id saved in the browser as `printella-device`). Admin: "Reset devices" (also done by "New code").
- Members can delete only their own posts and replies (checked in the database). Admin can hide or delete anything.
- Demo mode (no Supabase config) has sample members; try code `DEMO-CODE-2026`.

## Community: permanent profiles, memberships and renewals (added 2026-12-10)
Migration `supabase/migrations/20261210130000_community_membership_identity.sql` (also appended to `supabase-setup.sql`). Test: `supabase/tests/community_membership_test.sql` (55 checks, runs in a transaction and rolls back).
- `circle_members` is the member's **permanent profile**. Access comes only from `circle_memberships` (status active/expired/pending, starts_at, expires_at): active and expires_at > now. The old columns `circle_members.expires_at` and `disabled` are no longer used (kept, not dropped).
- Posts, replies and reactions are `ON DELETE SET NULL` from profiles (were CASCADE). Expiry deletes nothing. Admin "Delete profile" keeps their posts (shown as "Former member").
- Auto-kick: pg_cron job `circle-expire-memberships` every 15 min sets status = expired. Every member call also checks the date.
- Renewals: expired members tap "Ask to renew" (proof: last code, username + PIN, or a device they used before = "Is this you, @username?"). Admin > Community members > Renewal requests: Approve (new code on the SAME profile, old code invalid forever via `private.circle_old_codes`, devices reset, copied Messenger message with "X new templates since you left") or Reject.
- PIN: members set a 6-digit PIN inside the Community (hashed in `private.circle_pins`; 5 wrong = locked 15 min). "Lost your code? Log in with your username and PIN" on the join page. Admin: Reset PIN.
- Welcome back banner after renewal: "X new templates since you left" (once per membership).
- Admin > Community page > "Show a Former member tag" switch (`settings.circle.formerBadge`, off by default).

## Community: pictures in posts and a category guide (added 2026-12-10)
Migration `supabase/migrations/20261210160000_community_post_pictures.sql` (applied to the live project, also appended to `supabase-setup.sql`).
- Post box: "Pick what your post is about:" above the category buttons; the chosen one shows a ✓. Members tap a button (no hashtags).
- "Add a picture": one picture per post, no videos. The browser shrinks it (longest side 1280px or less, JPEG, under 400 KB). A post can be just a picture.
- Pictures are in their own table `circle_post_images` (post_id, image data URL), not in `circle_posts`, so loading the Community stays light. `circle_load` gives `has_image`; the page then calls `circle_post_image(code, device, post)` for each picture (only for posts the member can see). Visitors can't read the table; the admin can.
- `circle_post` has a new optional `p_image` (the old 4-value call still works). Error `bad_image` for a wrong or too big picture.
- Member page: tap a post picture to see it up close (reuses the zoom window). Admin > Community posts shows the picture on waiting and shown posts (tap to open it bigger). Deleting a post deletes its picture.


## Community: pinned posts (added 2026-12-10)
Migration `supabase/migrations/20261210170000_community_pinned_posts.sql` (applied to the live project, also appended to `supabase-setup.sql`).
- `circle_posts.pinned` (default false). Admin > Community posts: "📌 Pin to top" / "Unpin" on any shown post, and a "📌 Pin to the top" box when posting as Printella.
- `circle_load` returns `pinned` and puts pinned posts first (also inside the 300-post limit). Members see a "📌 Pinned" tag; Home > From the community shows pinned posts, then the 2 newest.

## SEO / Google search (added 2026-12-10)
- `index.html` head: longer title and description, canonical `https://printellatemplate.site/`, https Open Graph image and `og:url`, and JSON-LD (Organization + WebSite, with the Facebook page in `sameAs`). The Home route sets the same title in `route()`.
- The hidden "503 updating" page uses `<p class="uh">` instead of a second `<h1>`, so Google sees one main heading.
- `robots.txt` (allows the site, blocks admin.html, /supabase/, HANDOFF.md and .sql files) and `sitemap.xml` (the home page) at the site root.
- Private files: `_config.yml` tells GitHub Pages (Jekyll) to leave `HANDOFF.md`, `supabase-setup.sql` and `supabase/` off the website. They stay in the branch. `.nojekyll` was removed for this. If you add another private file, add it to the `exclude` list (patterns match by name start, so use `supabase/` and not `supabase`). Note: the GitHub repo itself is public, so these files can still be read on github.com.
- `index.html` sends http:// visitors to https:// with a tiny script (backup for GitHub's "Enforce HTTPS" setting).
- IndexNow (Bing, Yandex and others): key file `1917c45acf51b2fb87a47407c0183451.txt` at the site root. After a big change, POST the URLs to https://api.indexnow.org/indexnow with that key.
- Google Search Console: verified with the HTML file `googleb983cd1511e4e4b8.html` at the site root (URL-prefix property https://printellatemplate.site/). Never delete this file, or Google loses the verification.
- Template links: `?t=<template id>` works like `#t-<template id>` (handled just before the first `route(true)` in `index.html`). Pinterest pins use `?t=<id>&from=Pinterest`.
- Pinterest pins: `pins/*.jpg` (1000×1500) are served so Pinterest's bulk upload can fetch them. 25 pins of original designs; templates with licensed characters (Sanrio, Barbie, Bluey, Paw Patrol, anime, Doraemon), the Spotify CD keychain and the government-logo poster were left out on purpose.
- Admin → **📌 Pinterest** tab (Pinterest's bulk CSV upload is not offered on this account, so pins are posted by hand): every visible template with a preview image gets a pin. The picture is drawn in the browser on a canvas (`pnDraw`), same look as `pins/*.jpg`. Title/description: hand-written for the first 25 (`PN.copy`, by template id), made from the name, details and price for new ones (`pnInfo`). Board picked from name + category (`pnBoard`). Lists: To post / Done / Not for Pinterest, saved in `settings.data.pinterest` = `{done:{id:date}, skip:{id:true|false}}`. Names that look like brands or characters (`PN.brand`) and two fixed ids (`PN.noPin`: Spotify CD keychain, government-logo poster) start in Not for Pinterest; skip false overrides that. To post is sorted by season, then newest.
- `pin-helper.html` is now only a "moved to admin" note. Ticks made on it (localStorage `printella-pins-done`) are moved into the saved Done list the first time the admin is opened in that browser.
- Owner still to do: add the site in Google Search Console (Domain property, TXT record in Vercel DNS), submit `sitemap.xml`, and turn on "Enforce HTTPS" in GitHub → Settings → Pages (the github.io address redirected to http:// on 2026-12-10).

## Community: Cost Calculator (added 2026-12-11, LIVE)
Migration `supabase/migrations/20261211090000_community_cost_calculator.sql` (applied to the live project, also appended to `supabase-setup.sql`). Code: `printella-calc.js` (loaded on `index.html`), data calls `circle.calcList/calcSave/calcDelete` in `printella-data.js` (with demo-mode copies).
- Members only: Community member area → "Cost Calculator" tab (also a "Live Cost Calculator" tile on the member Home). Lives in `#cmCalc` outside `#cmPanel`, so the 1-minute refresh never clears what the member typed.
- Order calculator: product, pieces, customer, date; materials (pack price ÷ pieces in pack × used for 1 product); optional waste %, electricity, effort (hours × rate), packaging per piece, delivery/other; profit % chips (+30/50/100/150 or custom), round up to ₱1/₱5/₱10, or own price → live puhunan, suggested price, profit (red when losing). Save / Copy summary / New order. The form is kept as a draft on the device (`printella-calc-draft-<username>`).
- My spending: date, item, store/supplier, amount, note. This week (Mon–Sun), this month, chosen month; edit/delete.
- Saved orders: open (edit), use for a new order, delete; totals.
- Excel: real .xlsx downloads for spending and saved orders (small built-in writer, no library).
- Colors follow the site palette (the "Change colors" button was removed on 2026-12-11).
- My stock (added 2026-12-11): kind 'stock' records `{name, unit, per, qty, price, low, log[≤60]}` (migration `20261211120000_community_calc_stock.sql` widens `circle_calc_kind_check` and `circle_calc_save`). Add item (packs × per + loose; optional "also add to My spending"), + Bought more, − Used some, Edit (count correction is logged), Delete, Excel. "Running low" when qty < low; tab shows "N low". Saved orders → "✓ I made this" takes each material out of the stock item with the same name (use × pieces, + waste %, rounded up), skips names not in stock, saves `made:{at,used:[{id,name,n}]}` on the order; "Put back in stock" reverses it. Order calculator: material names suggest stock items, fill pack price/pieces, and show a Stock check.
- Database: `circle_calc` (member_id, kind 'order'|'expense', data jsonb ≤ 20 KB; 3000 per kind per member). No direct access; `circle_calc_list/save/delete(code, device, …)` check the code, device and active membership via `private.circle_member`. Deleting a profile deletes their records (cascade). Live check (rolled back): expired and wrong codes blocked, members can't read/edit/delete others' records, anon can't read the table.
- Prices: none are preset. Members type their own.

## Community: visitors and downloads (added 2026-12-11, LIVE)
Migration `supabase/migrations/20261211170000_community_activity.sql` (applied to the live project, also appended to `supabase-setup.sql`).
- Table `circle_activity` (member_id, username snapshot, action 'visit'|'download', item_id, item_title, via 'canva'|'drive'|'picture'). Only the admin can read or delete it; visitors can't read it. Rows older than 1 year are removed automatically.
- Members write only through `circle_track(code, device, action, item, via)`, which checks the code, device and active membership (`private.circle_member`). A visit is logged at most once every 30 minutes per member; the same template + button at most once every 2 minutes.
- Website (`index.html`): a visit is logged when a member opens `#community` (login, PIN login or reload). Downloads: taps on "Open in Canva" / "Google Drive" (`a[data-dl]`) and "Save picture" in the template zoom window. Errors are ignored so members never notice.
- Admin → **👀 Community visitors** tab (after Community page): Today / 7 days / 30 days / All time; cards; Members list (visits, downloads, last seen; tap a username to filter); Most downloaded templates (counted per member); Latest activity feed with search and a Visits/Downloads filter. Refreshes every minute while open. The tab badge = members active today.
- Demo mode keeps the log in memory (`demoActivity`).

## Community templates: PDF upload (added 2026-12-11, LIVE)
Migration `supabase/migrations/20261211190000_community_template_pdf.sql` (applied to the live project, also appended to `supabase-setup.sql`).
- `circle_items.pdf_link` (text, ≤ 1000). `circle_load` now returns `pdf_link` (the migration patches the live function text; `circle_track` and `circle_activity.via` accept `'pdf'`).
- Admin → Community content → Template: "PDF file" box + "Upload a PDF" (PDF only, up to 50 MB, saved to `printella/community/` in the public bucket with a random name, like a Drive "anyone with the link" file). A template needs a Canva link, a Drive link or a PDF.
- Member page: "⬇ Download PDF" button (`pdfHref()` adds `?download=<title>-printella.pdf` for uploaded files). Taps are logged as downloads via `pdf` and show as "PDF" in Admin → 👀 Community visitors.
- Guide & materials PDF (added 2026-12-11, migration `20261211210000_community_template_guide_pdf.sql`): optional `circle_items.guide_link`, returned by `circle_load`. Admin → Community content → Template has "Guide & materials PDF (optional)" + "Upload the guide PDF" (file fields now say which box they fill with `to:`). Members see "📘 Guide & materials" only when it is set (file name `<title>-guide-printella.pdf`). Taps are logged with via `guide` ("Guide & materials" in Community visitors).

## Products: physical products and client orders (added 2026-12-16)
Migration `supabase/migrations/20261216100000_products.sql` (also appended to `supabase-setup.sql`).
- Table `products` (name, kind 'product'|'made', category, price text, details, description, made_for, image, gallery jsonb ≤15, orderable, sold_out, featured, sort, hidden). Visitors read shown rows only; only the admin can change them (same rules as `finds`). In realtime.
- Website: `#products` page (menu link "Handmade by Printella" after Templates, `#navProd`; the name is `prodNav`, up to 30 letters). It shows only when at least one product is showing. Filters: All / 🛍️ Ready to order / 💝 Made for our clients (only when both kinds exist), plus category buttons (2+ categories). Cards swipe through photos (tap = the template zoom window), show Sold out, and have "Order this" / "Order one like this" / "Ask about restock" (`data-pord`). That opens the existing ✨ Personalize form with the product name filled in, so requests land in admin → Personalize. A "Request a custom order" box sits at the bottom. Featured products (up to 4) show on Home (`#ppHome`) after Featured templates.
- Admin → **📦 Products** tab: generic form/list (`FIELDS.products`), more photos via `PGAL`, `prodKind()` shows "Made for" only for client orders. Sort: `sort` number ascending, then newest.
- Words: admin → Website words → Products page (`prodNav`, `prodTitle`, `prodLead`, `prodOrderLead`).
- Demo mode has 5 sample products.

## Handmade by Printella Facebook kit (added 2026-12-16)
- Admin → **📣 Handmade FB** tab (after 📦 Products). For the owner's separate Facebook **Page** "Handmade by Printella" (physical product orders).
- Pictures drawn in the browser in the Pinterest-pin style (reuses `pnRound`, `pnWrap`, `pnLoadImg`, `pnCopy`, `pnSite`): profile picture 720×720 (`fkDrawProfile`), cover 1640×624 (`fkDrawCover`, Facebook Page cover size; no photos, drawn hearts and sparkles; words inside x 300–1340 so the phone crop keeps them; "We customize…" line and a "Visit us: printellatemplate.site" button), "Now open for orders" and "How to order" posts 1080×1350 (`fkDrawNowOpen` shows a "We customize" list instead of photos until products have photos, `fkDrawHow`, steps in `FK_STEPS`), and one post per shown product with a photo (`fkDrawProduct`; tag changes for Made for a client / Sold out). Redrawn when a product changes (`fkSig`). One at a time (`fkQueue`), like the pins.
- Copy texts: page name, categories, username, bio (under 101 letters), website (`?from=Facebook-Handmade#products`), About, Messenger greeting, instant reply, 4 FAQs, quote saved reply (`fkTexts()`), plus captions (`fkStartPosts()`, `fkCaption(p)`).
- Page link saved in `settings.data.handmade` = {link, msgLink} (facebook.com/<name> → m.me/<name>). On the website only the order form's "Message us now" (`#perDone [data-msg]`) uses `msgLink`; everything else keeps `settings.messageLink`.
- **Editable words (2026-12-16):** 📣 Handmade FB → "✏️ Change the words" has a box for every word on the profile, cover, the 2 first posts (incl. the 4 How-to-order steps and the "We customize" list), product post labels, the footer of every post, both captions and all page texts (`FKW_GROUPS`). Saved in `settings.data.handmade.words` (only words that differ from the default; `{link}` = the Products page link). `fw(k)` reads a word. Saving the page link keeps the words (both live in `FK.hm`). Product posts still come from the product itself (📦 Products).

## ID Photo Maker: paid page (added 2026-12-28, HIDDEN until the owner turns it on)
- Page `index.html#id-photo`, menu link `#navIdp`. Shown when `settings.data.idphoto.show` is true, on the owner's own devices (`printella-is-admin`), or to people with a saved code (`printella-idp-code`). Settings: `show`, `price` (99), `circle` (active Community members use their member code), `text`.
- **Free with an access code (added 2026-12-27):** `settings.data.idphoto.free` (default true). The page then shows "Free" and a button to the owner's Messenger (`messageLink`, with the question already typed) instead of the price and payment form. The code is still needed. The owner makes one code per person in Admin → ID Photo and sends it with "Copy message for Messenger". Untick "Free" to go back to paid. No database change.
- Admin → ID Photo → "Who uses it": codes given, people who used it (`last_used_at`), used in the last 7 days, not used yet. Community members who use their member code are not counted.
- `printella-idphoto.js`: price, GCash / MariBank QR (from `payMethods`, peso ones only), receipt form, code box. The tool is `id-photo.html` in a frame (its colors come from the website): `id-photo-cutout.js` (background, runs on the device), `id-photo-face.js` (auto framing, OpenCV LBP data), `id-photo-sheet.js` (paper sizes, layout, exact-size PDF, test page), `id-photo-records.js` (calculator, history, inventory). Photos are never uploaded.
- Admin → **🪪 ID Photo**: settings, payments to check (Approve makes or renews the code +1 year and emails it), make a code, renew, turn off, reset devices.
- Database: `supabase/migrations/20261228000000_idphoto_access.sql` (`idphoto_users`, `_devices`, `_orders`, `_records`). Visitors only use `idphoto_open/save/delete/request`; each call checks the code, 2 devices and end date. Receipts go to the private `receipts` bucket. Emails: edge function `idphoto-email`.
- The lock is in the browser page, so it stops normal visitors, not programmers. Records and codes are protected by the database.
- Demo mode code: `IDP-DEMO-2026`.
