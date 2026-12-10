# Tindahan ni Lola – Release plan (handoff para sa bagong session)

Kopyahin ang buong file na ito at i-paste sa bagong session.

## Nasaan ang game
- **Main game (artifact):** "Tindahan ni Lola"
  - slug: `f622e11e-693a-4431-bf48-a66d709a6b9a`
  - files: `index.html`, `game.js` (~375 KB, lahat ng logic), `diorama.js` (3D title screen), `fonts.css`, `fonts/*.woff2`, `vendor/three.module.min.js` (Three.js r170)
- **TEST copy (artifact):** "Tindahan ni Lola · TEST (bukas lahat)"
  - slug: `60dc67c4-6e01-4f1a-ba1b-1473a05ab381`
  - Naka-Level 25 / Araw 13, may TEST panel sa kaliwang ibaba.
  - Ang huling version ay may 3D na si "Aling Rosa" (`customer3d.js` at mga dagdag sa `game.js`/`index.html`). **Kailangang alisin ito**: ibalik ang TEST sa nakaraang version (`1796821261-92c3`) o tanggalin ang mga dagdag.
- Ang main game ay **hindi** nagalaw at wala si Aling Rosa doon.
- Ang 3D na Aling Rosa prototype ay nasa repo na `printellatemplate-create/Printella-site`, branch `claude/quirky-galileo-tjons4`, folder `tindahan-ni-lola/`, para sa susunod na upgrade ng mga tao.

## Mga napagpasyahan
- **Release:** web game, hanggang **Level 50** lang muna.
- **Hosting:** **private GitHub repo** na `tindahan-ni-lola` (libre, walang Pro) + **Vercel Hobby** (libre) para sa playable link, hal. `tindahan-ni-lola.vercel.app`. Walang GitHub Pages.
  - Paalala: ang Vercel Hobby ay para sa hindi pinagkakakitaan. Walang ads o bayad sa web version, kaya okay.
  - Status: sinimulan ang paggawa ng repo pero na-interrupt. **Tingnan sa github.com kung nagawa na ang `tindahan-ni-lola`** bago gumawa ulit.
- **Proteksyon ng code:** i-minify/obfuscate ang JS bago i-deploy. Ang na-build na bersyon lang ang ilalagay sa Vercel; ang malinis na source ay nasa private repo.
- **Subukan muna sa TEST** bago ilipat sa main at i-deploy.

## Plano

### Phase 1 – Paghahanda sa release
1. Pigilan ang XP sa **Level 50**, may note na "Abangan ang susunod na update!" Palitan ang mga text na "hanggang Level 100." (Lahat ng 97 paninda ay Level 50 pababa na.)
2. **Itago muna:** water refilling, ukay-ukay, ihawan, balut, labada, vending machine. Walang button o hamon para sa mga ito.
3. **Court pa rin sa harapan** (sa bintana), pero **walang naglalaro**. Alisin ang mga batang naglalaro at ang bola (`inCourtDyn()` sa `game.js`).
4. **Makikita pa rin ang harap ng tindahan at puwede pa ring magwalis.**
5. **Piso WiFi bilang level upgrade:** nakadikit sa **pader sa loob** ng tindahan. Sa loob din ito bubuksan/isasara at kukunin ang barya (wala sa labas).
6. Alisin si Aling Rosa sa TEST.

### Phase 2 – Mga tao
7. **Iklian ang leeg** ng lahat ng tao. Iisang lugar lang ang gumuguhit ng katawan: ang `person()` function sa `game.js` (leeg: `<rect x="190" y="140" width="20" height="50">`).

### Phase 3 – Tindahan at paninda (makulay, HINDI gumagalaw)
8. Ayusin ang **gilid na may mga nakasabit**: magulo ito, at **natatakpan ng settings at HUD buttons** ang mga paninda. Ilipat ang mga button para kita ang tinda.
9. **Mas magagandang shelves at lagayan.**
10. **Makukulay na garapon** (iba't ibang kulay ng takip at kendi).
11. **Packaging na may istilo at label, WALANG brand name:**
    - Generic na pangalan lang ng produkto sa label: "PANSIT CANTON", "MAMI", "KAPE 3-in-1", "PANDESAL", "SARDINAS", "GATAS", "KENDI" at iba pa.
    - May drawing na totoong itsura ng produkto (hal. pansit canton na may gulay at itlog, mangkok ng mami, tasa ng kape), at flavor sa ibaba kung meron (hal. "Kalamansi").
    - Hango ang istilo sa tunay na packaging ng Filipino snacks (kulay, hugis, layout). Maghanap ng reference sa web. **Huwag gumamit ng totoong pangalan o logo** (walang "Lucky Me" atbp.).
    - Hindi plain na kahon o square: may hugis (unan na may kulot na dulo ang noodles, makitid na sachet ang kape, plastic na may bintana ang tinapay), may anino at highlight, at laging nababasa ang label.
12. **Tinapay na naka-plastic** na may label. **Magdagdag ng paninda** (kendi, meryenda at iba pa).
13. **Gulay:** alisin sa halo-halong shelf. Ilagay sa **labas, sa harap ng tindahan, nakadikit sa may roll-up/shutter**, gaya ng tipikal na Pinoy sari-sari store (kamatis, sibuyas, bawang, talong, sitaw sa bilao o supot). Makikita mula sa bintana at sa harap ng tindahan.

### Phase 4 – Sukli at reklamo
14. **Puwedeng magkamali sa sukli.** Kapag **sobra** ang sukli, iba-iba ang reaksyon:
    - **Tapat:** ibabalik pero pagsasabihan ka ("Sobra 'to, apo! Mag-ingat ka sa pagbilang.").
    - **Tuso:** tatanggapin at aasarin ka ("Haha, salamat! Lugi ka!"); mawawala ang sobra.
    - **Naiinis:** magagalit, at puwedeng **hindi na bumalik** nang ilang araw.
15. **Dagdagan ang mga reklamo** (mga listahang `RK` at `RKX` sa `game.js`): mali ang abot, kulang/sobra ang sukli, matagal, walang stock, marumi ang harapan, madilim, mainit, pati espesyal na linya ng mga bata, lolo at si Marites.

### Phase 5 – Release
16. Subukan sa TEST → ilipat sa main game → i-commit sa private repo `tindahan-ni-lola` → i-minify → i-deploy sa Vercel → ibigay ang link sa user.

## Paalala sa pagtatrabaho
- Ang user ay nagsasalita ng Tagalog/Taglish; sumagot sa parehong wika.
- Ipakita muna ang resulta sa TEST bago ang main game.
