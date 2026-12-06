# Rosie portfolio

Simple HTML website (walang build step). Lahat ng text, links at pictures ay nasa **`content.js`**.

- `index.html`: ang layout
- `content.js`: ang mga salita, links, projects, reviews, quiz (dito ka mag-e-edit)
- `assets/style.css`: kulay at design (purple `--violet`, beige `--cream`, yellow `--sun`)
- `assets/main.js`: ang interactions (intro, likes, inbox demo, quiz, envelope)
- `assets/img/`: mga larawan

## I-preview sa computer
Buksan lang ang `index.html` sa browser (double-click).

## I-publish sa Vercel
1. vercel.com → Add New → Project → piliin ang repo.
2. Root Directory: `portfolio`. Framework: Other. Walang build command.
3. Deploy. May libreng link agad (hal. `rosie-portfolio.vercel.app`).
4. Domain: Project → Settings → Domains → i-type o bilhin ang domain.

## Bago i-share
Sa `content.js`, ilagay ang `facebookPageUrl` (Printella page) at `messengerUrl` para lumabas ang mga button.
