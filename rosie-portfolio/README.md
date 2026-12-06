# Rosie Nulada portfolio

Lahat ng laman ng website ay nasa **`content.json`**. Hindi mo kailangang galawin ang layout para mag-edit.

```
rosie-portfolio/
├── index.html          ← ang website (layout lang, walang text dito)
├── content.json        ← LAHAT ng text, links, images, projects, testimonials, followers
├── admin/index.html    ← ang /admin page (may login)
├── api/                ← maliit na "server" para sa admin save at upload (Vercel)
├── assets/img/         ← mga WebP images galing sa PDF mo
├── assets/uploads/     ← dito napupunta ang mga bagong upload galing admin
├── assets/og-image.jpg ← preview image kapag shinare ang link sa FB/Messenger
├── server.js           ← para ma-run mo sa sarili mong computer
└── vercel.json         ← settings para sa Vercel
```

---

## 1. Paano i-run sa computer mo

1. I-install ang **Node.js** (LTS version) galing sa https://nodejs.org
2. Buksan ang Terminal (Mac) o Command Prompt (Windows), tapos pumunta sa folder:
   ```
   cd path/papunta/sa/rosie-portfolio
   node server.js
   ```
3. Buksan sa browser:
   - Website: http://localhost:3000
   - Admin: http://localhost:3000/admin (password: **changeme**)
4. Kapag nag-save ka sa admin habang local, diretso itong nase-save sa `content.json` sa computer mo.

Para palitan ang local password: `ADMIN_PASSWORD=bagongpassword node server.js` (Mac) o `set ADMIN_PASSWORD=bagongpassword && node server.js` (Windows).

---

## 2. Paano mag-edit ng content

### Option A: Gamit ang /admin (pinakamadali)
1. Pumunta sa `https://your-domain.com/admin` at mag-log in.
2. Piliin sa kaliwa ang section (Hero, Projects, Testimonials, Contact, etc.).
3. I-edit ang text, links at images. May **Upload image** button sa bawat image (automatic na nire-resize at ginagawang WebP).
4. Sa Projects at Testimonials: **+ Add** para magdagdag, **✕** para mag-delete, **↑ ↓** para mag-reorder.
5. **Preview** = tingnan muna bago i-publish. **Save & publish** = live na after ~1 minute.
6. May **Download content.json** din para may backup ka.

Tips:
- Lagyan ng `*stars*` ang isang salita sa heading para maging pink italic. Example: `Meet *Rosie*`
- Sa "About" body, maglagay ng blank line para gumawa ng bagong paragraph.
- Follower count: nasa **Proof: my own page → Follower count** (number lang, e.g. `10.8`, tapos `K` sa "After the number").

### Option B: Direkta sa content.json
Buksan ang `content.json` sa kahit anong text editor (VS Code, Notepad), i-edit, i-save. Ingat lang sa quotes `"` at commas `,`. Kapag nasira ang format, hindi maglo-load ang site. Pwede mong i-check sa https://jsonlint.com

---

## 3. Paano i-deploy sa Vercel at i-connect ang domain

### Step 1: Ilagay sa GitHub
Nasa GitHub na ito (repo `printellatemplate-create/Printella-site`, folder `rosie-portfolio`).
Kung gusto mo ng hiwalay na repo para sa portfolio, gumawa ng bagong repo at i-upload ang laman ng `rosie-portfolio` folder.

### Step 2: I-import sa Vercel
1. Mag-sign in sa https://vercel.com gamit ang GitHub account mo.
2. **Add New → Project →** piliin ang repo.
3. Sa **Root Directory**, piliin ang `rosie-portfolio` (kung nasa folder pa rin siya).
4. Framework Preset: **Other**. Walang build command.
5. Pindutin ang **Deploy**. May libreng link ka na agad, e.g. `rosie-portfolio.vercel.app`.

### Step 3: I-setup ang admin save (Environment Variables)
Para gumana ang **Save & publish** sa live site, kailangan ng admin ng permission na mag-save sa GitHub repo mo.

1. Gumawa ng GitHub token: GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate new token.
   - Repository access: **Only select repositories** → piliin ang repo mo
   - Permissions → Repository → **Contents: Read and write**
   - Kopyahin ang token (minsan lang ito ipapakita).
2. Sa Vercel: Project → **Settings → Environment Variables**, idagdag:

   | Name | Value |
   |---|---|
   | `ADMIN_PASSWORD` | ang password na gusto mo para sa /admin (gawing mahaba at mahirap hulaan) |
   | `GITHUB_TOKEN` | yung token na kinopya mo |
   | `GITHUB_REPO` | `printellatemplate-create/Printella-site` (o ang bago mong repo) |
   | `GITHUB_BRANCH` | ang branch na naka-connect sa Vercel production, usually `main` |
   | `SITE_DIR` | `rosie-portfolio` (blangko kung nasa root ng repo ang files) |

3. **Deployments → Redeploy** para ma-apply.

Paano ito gumagana: kapag nag-Save ka sa admin, ina-update nito ang `content.json` sa GitHub, tapos automatic na nagre-redeploy ang Vercel. Live na after mga 30–60 seconds.

### Step 4: Bumili at i-connect ang domain
1. Sa Vercel: Project → **Settings → Domains** → i-type ang domain na gusto mo (e.g. `rosienulada.com`).
2. Kung wala ka pang domain, may **Buy** option diyan mismo. Kapag sa Vercel mo binili, automatic na naka-setup ang DNS.
3. Idagdag pareho ang `rosienulada.com` at `www.rosienulada.com`, tapos i-redirect ang isa papunta sa isa.
4. Hintayin ang green check ✓ (minsan ilang minuto, minsan hanggang 24 hours). Libre at automatic ang HTTPS.

### Step 5: Palitan ang "your-domain.com"
Pagkabili ng domain, palitan ang `https://www.your-domain.com` sa:
- `index.html` (canonical, og:url, og:image, twitter:image, at JSON-LD url)
- `robots.txt` at `sitemap.xml`
- admin → Website & SEO → Your website address

Importante ito para lumabas nang tama ang preview image kapag shinare mo ang link sa FB, Messenger at LinkedIn.

### Netlify o Cloudflare Pages?
Gagana ang website mismo (i-drag lang ang folder o i-connect ang repo, walang build command). Pero ang **admin save** ay ginawa para sa Vercel. Sa ibang host, mag-edit ka gamit ang local admin (`node server.js`), tapos i-upload ang bagong `content.json`.

---

## 4. Security notes
- Huwag i-share ang `ADMIN_PASSWORD` at `GITHUB_TOKEN`. Nasa Vercel lang sila, wala sa code.
- Kapag pinalitan mo ang `ADMIN_PASSWORD`, automatic na nala-log out lahat ng naka-login.
- Ang `/admin` ay naka-`noindex`, kaya hindi lalabas sa Google.
