# Tindahan ni Lola: review and changes

## What was already strong
- The core loop is genuinely Filipino: tingi pricing, sukli with real coins and bills, magpabarya, utang in the Listahan, pekeng pera, plastik or bayong, chismis between suki (Marites vs Lorna), and the dama rivalry. These are what set it apart from generic shop sims.
- Many systems already work: suki relationships and stories, missions, daily pasalubong, decorations, Mingming's dress-up, price setting, and arranging the shelves.
- Hand-drawn SVG art with a consistent palette (mint, narra, capiz, sign-painter red).

## What was missing or weak (and what I did)

| Problem | Why it mattered | Change |
|---|---|---|
| **No designed levels.** Progress was XP-gated, so features unlocked whenever XP happened to cross a number, and after level 4 nothing new happened | No sense of a journey. Day 1 already had 2-item orders, and players met fake money before learning sukli | **Kabanata 1: 12 hand-tuned days.** Each day introduces one mechanic, then tests it: Day 1 single items, 2 plastik, 3 kwentuhan, 4 utang/reklamo, 5 rain, 6 pekeng pera, 7 bigasan, 8 brownout, 9 rush, 10 xerox/load, 11 fiesta, 12 **Lola Iska comes back** as the last customer. Then Malayang laro (endless, slowly more suki) |
| Stars were shown and then forgotten | Nothing to replay or brag about | Best stars per day are saved. New **Kalendaryo** screen (HUD and title) shows the 12 days and a total out of 36 |
| Goals were vague | Players didn't know what 3 stars needed | The morning sheet shows the day's name, **Bilin ni Lola** (what's new), and three clear star goals |
| Patience was the same on every day | Day 1 felt rushed and late days felt easy | Per-day patience curve (0.55× → 1.1×) and order size (1 → 3 items) |
| **Bug:** spoilage ignored its own 50% fraction | All 11 pandesal spoiled on Day 1 even though the player never bought them | Spoils the intended half, never on Day 1 |
| Fake ads ("Halimbawang ad" with a 5-second lock) | Showing fake ads violates Play policy and looks unfinished | Ads only run through the real AdMob bridge in the Android app. There are none in the browser |
| Fake purchases ("Kunin (prototype)") | Same problem | Purchases go through Google Play Billing in the app. In the browser the shop says it's available in the Play Store version |
| "Save to Google account" with no client ID | Showed a button that couldn't work (Google also blocks this sign-in method inside app WebViews) | Hidden until configured. See *Still to do* |
| Android back button would quit the app | Players lose their place | Back closes the open sheet, then returns to the title. It only exits from the title |
| "Bagong laro" erased everything with one tap | Easy to lose progress by accident | Asks for confirmation first |

## Making it not look vibe-coded
The usual giveaways were all there: three stacked `<style>` blocks overriding each other with `!important`, three fonts where one silently replaced another, emoji as UI icons (😊 🔒 🏅), "Prototype" text on the title screen, and placeholder ads.

- **One stylesheet, one design system:** a painted-wood primary button, a paper secondary button, a chalkboard ledger for the HUD, paper-note dialogs, and Lola's yellow sticky note for tips. Kalam (handwriting) is used only for headings and Lola's letters; Nunito for everything you read.
- **Drawn icons instead of emoji:** mood is a coloured dot, and stars, locks and medals are SVG.
- **Fonts bundled locally** (Latin + Latin-ext, so ₱ works), so the game works fully offline, which the Play Store app needs.
- The HUD now shows the day (e.g. *Araw 3/12*) with a progress bar for today's suki, instead of a level number that meant nothing to players.

## 2D + 3D
- **Title screen is a real 3D diorama** (Three.js, bundled offline): the sari-sari store with mint planks, a corrugated-tin roof, the painted sign, a diamond grill with the *abutan* hole, shelves inside, a bench, potted plants, an electric post with tangled wires, banderitas, a palm tree, neighbours' houses, and a tricycle passing by. It's lit like golden hour.
- **The people are the game's own 2D art** (Lola, Junjun, Aling Nena, Mingming), used as billboards in the 3D world, the same "HD-2D" idea as in Octopath Traveler.
- **Simulan** flies the camera into the window, then cross-fades into the 2D store. You're now behind the counter.
- **End of day:** the summary appears over the same diorama **at night**: shutter down ("Sarado po!"), streetlight on, stars.
- If a phone can't run WebGL, it falls back to the original 2D title.

## Still to do (recommended order)
1. **Test on a real low-end Android phone** (e.g. a ₱4,000 phone). If the 3D title stutters, lower `setPixelRatio` in `diorama.js` to 1 and turn off shadows.
2. **Sound:** the music is synthesised beeps. Real short loops (guitar, rondalla, kulintang-lite) and real SFX (coins, tricycle, rooster) would be the biggest single quality jump. Use royalty-free or commissioned audio only.
3. **Cloud save:** replace the Drive web sign-in with **Google Play Games Services, Saved Games** (works inside the app). Until then, progress is saved on the phone.
4. **Kabanata 2** ideas: a *karinderya* corner, sari-sari delivery by bike, a typhoon week, Pasko with *noche buena* items, and Lola's own backstory (the 1968 photo on the wall).
5. **Localization:** an English toggle would widen the audience (OFWs' kids, Fil-Ams).
6. **Analytics:** add something simple and privacy-friendly to see where players quit (which day).

## Files
- `original/`: your game exactly as it was in the artifact (untouched backup)
- `game/`: the improved game
- `android-app/`: the Android project · `PLAY_STORE_GUIDE.md`: publishing steps · `store-assets/`: icon, feature graphic, screenshots, privacy policy
