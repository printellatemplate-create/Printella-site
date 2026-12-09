# Tindahan ni Lola – Three.js customer prototype

Open `index.html` in a browser (self-contained, works offline).

- **Store view** – you're behind the sari-sari store window. The customer walks up, orders, and waits. Click **Iabot ang order (Serve)** before her patience bar runs out.
- **Inspect customer** – turntable with Front / Side / Back / Top views (to compare against the reference sheet), expressions and animations.

## Files
- `src/customers/lola.js` – the floral-shirt lola customer, built from primitives (no model file). Her name, lines, patience and usual orders are in `LOLA_CUSTOMER` at the top.
- `src/textures.js` – canvas textures: floral shirt, woven bag, and the face (redrawn for expressions and blinking).
- `src/main.js` – store scene, customer flow (arrive → order → served / walks away → leave), inspect scene.
- `src/index.template.html` – UI.

## Build
```
npm install
npm run build   # writes index.html
```
