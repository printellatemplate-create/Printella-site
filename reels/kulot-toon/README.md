# Kulot Toon

Ang art style at format ng mga reels natin. Kapag sinabing **"Kulot Toon"**, ito ang susundin.

![Preview](kulot-toon-preview.jpg)

## Ang format
- **Uri ng content:** "Para ikaw ay..." na life hack tungkol sa tao. Seryosong steps gamit ang gamit sa bahay, tapos may plot twist na nanloloko sa dulo.
- **Daloy:** seryosong steps (mga 25–28 segundo), tapos twist (mga 8–10 segundo), tapos babalik sa simula para mag-loop.
- **Sukat:** 9:16, 1080×1920, 30 fps, mga 40 segundo.
- **Proseso:**
  1. Content list.
  2. Pipili ang user.
  3. Script, na nakaayos para madaling i-copy sa ElevenLabs: walang label, walang numero, walang direksyon, at hiwalay ang bawat boses.
  4. Hihintayin ang voiceover mula sa user.
  5. Animation na nakaayon sa boses.
- **Huwag gayahin** ang mga reference na ipinapakita ng user, pati ang itsura ng character nila. Sariling disenyo lagi.

## Itsura (art style)
Malinis na 2D cartoon na parang drawing. Flat na kulay, makapal at bilugan ang outline, at simple pero detalyado ang background.

- **Outline:** `#2A1B14` (dark brown, hindi itim), 7–9 px, bilugan ang dulo at kanto.
- **Background:** buong kwarto o lugar na may sariling detalye, tulad ng sahig na kahoy, bintana na may buwan, poster, tiles, ref, o pinto. Kapag gabi, may overlay na `rgba(16,22,58,.3–.4)`.
- **Mga eksena:** top-down (tanaw mula sa kisame) para sa nakahiga sa kama, at harapan para sa nakatayo o nakaupo. Mabilis na cut na may kaunting puting flash.
- **Galaw:** pop-in na may `outBack` ease, mahinang zoom, kurap ng mata, screen shake kapag sumisigaw.

### Pangunahing character: Tonyo
- **Ulo:** medyo pahaba (ellipse 102×108), balat `#D9A06B`, tainga `#C98A5A`, pisngi `#E8736A` na 55% opacity.
- **Buhok:** kulot at malago (cloud of curls), kulay `#3B2418`, may maliliit na curl highlight na `#6A4330`, at isang tikwas na kulot sa tuktok.
- **Mukha:** makapal na kilay `#3B2418`, maliit na ilong na arc `#8A5633`, at puyat na eye bags na violet `#9B7BB8` at `#B9A0CF`.
- **Mga ekspresyon ng mata:** `wide` (dilat), `hopeful` (malaking makinang na pupil), `closed`, `happy` (^ ^), `angry` (nakakunot na kilay).
- **Damit:** mint green na pajama `#6CC79A` na may puting polka dots `#EFFFF5`, at puting collar.
- Kasama sa function na `head()` ang mga bibig na `talk` at `shout`, na gumagalaw ayon sa lakas ng boses mula sa `env.json`.

### Mga kulay na madalas gamitin
| Gamit | Kulay |
|---|---|
| Dilaw na badge o tag | `#FFD84D` na may outline na `#151018` |
| Pader ng kwarto (gabi) | `#28356B` |
| Pader ng kwarto (maliwanag) | `#E9B97C` |
| Kumot | `#5566CF` na may maliliit na bituin |
| Kusina (tiles) | `#2E8C8C` |
| Sahig na kahoy | `#9A6A45` / `#7E5537` |

## Caption at text
- **Font:** Inter Black (900).
- **Laki at puwesto:** mga 104 px, nasa y ≈ 1330, lumalabas nang isang salita kada beses na may pop.
- **Kulay ayon sa nagsasalita:**
  - Narrator: puting text, outline `#151018` na 20% ng laki ng font.
  - Character: dilaw na `#FFD84D`.
  - Sigaw: pula na `#FF5A4E`, mas malaki at umuuga.
- **Step badge:** dilaw na bilog sa kaliwang itaas na may numero (1, 2, 3...).
- **Tag o label:** dilaw na arrow tag, halimbawa "MAINIT-INIT".
- **Espesyal na epekto:** kapag inaantok ang narrator, nahuhulog ang mga letra (`drip`). May "Zzz" para sa hilik, at "?!" kapag nagulat.

## Audio
- **Boses:** ang ElevenLabs voiceover ng user. Pinapantay ang lakas ng mga boses sa -20 dB na active RMS.
- **Background music:** mahinang music-box lullaby, sariling gawa (synthesized), mga 20 dB na mas mahina sa boses. Hindi dapat malakas.
- **Sound effects:** mahina rin, mga -20 hanggang -33 dB. Ang pinakamalakas (sigaw o kalabog) ay mga -16 dB lang. Hinahinaan ang hilik habang may nagsasalita.
- **Timing:** sinusukat ang simula at dulo ng bawat linya ng boses (`prep_voice.py`), at doon nakatakda ang lahat ng eksena at caption. Dapat walang delay sa pagitan ng boses at video.

## Paano gumawa ng bagong episode
Sa isang build folder, gawin ang mga ito:
1. Ilagay ang voiceover sa `vo/narrator.mp3`, `vo/tonyo.mp3`, at iba pa.
2. I-edit ang `PLACEMENTS` sa `engine/prep_voice.py`. Patakbuhin ito: ipi-print nito ang oras ng bawat linya, at gagawin ang `voice.npy`, `tvoice.npy`, at `env.json`.
3. Kopyahin ang `engine/scene.js`.
   - Gamitin ulit ang `head()`, `pajamaTorso()`, `arm()`, mga background, `captions()`, `stepBadge()`, `tag()`, at `zzz()`.
   - Palitan ang `CHUNKS` (ang mga linya at oras nila) at ang mga `scene*()` function para sa bagong kwento.
4. Silipin ang ilang frame: `node render.js preview 1.0 5.5 12 ...`.
5. I-edit ang listahan ng sound effects sa `engine/audio.py`, tapos patakbuhin ito para gawin ang `mix.wav`.
6. I-render ang buong video:
   - `node render.js full` para gawin ang `video.mp4`.
   - Tapos:
     ```
     ffmpeg -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest final.mp4
     ```

**Kailangan:** Node at Playwright (Chromium), Python 3 na may numpy, at ffmpeg.

## Mga episode
| # | Pamagat | Twist |
|---|---|---|
| 01 | Para Ikaw ay Makatulog Agad | Ang narrator ang nakatulog habang nagtuturo. Gising pa rin si Tonyo, at 2:48 na (isang minuto lang ang lumipas). "HOY! GISING!" "HA?!" Loop. |
