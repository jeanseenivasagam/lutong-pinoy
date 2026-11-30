# Lutong Pinoy — Web Demo

**Live demo:** https://lutong-pinoy-demo.netlify.app
**App-only view:** https://lutong-pinoy-demo.netlify.app/app

Lutong Pinoy (`ph.lutongpinoy.app`) is an offline Filipino recipe and meal-planning app for Android. This repository is its web demo: a browser version of the app's screens, shown inside switchable phone, tablet, and foldable frames, so you can try it without installing anything.

The Android app is in closed testing on Google Play. The demo runs entirely in the browser, with no backend. The recipe catalog and photos are bundled, and anything you change is saved to `localStorage`.

## Screenshots

![Lutong Pinoy multi-device demo](docs/screenshots/01-multi-device-showcase.png)
*The showcase page. The app runs live inside a device frame, with controls for device type, size preset, rotation, fold state, and resetting the demo data.*

![Browsing and filtering recipes](docs/screenshots/02-browse-search-filter.png)
*Discover: search by dish or ingredient, then filter by course, budget (Tipid), cooking time, protein, batch prep, or favorites.*

![Recipe detail with ingredients and cooking steps](docs/screenshots/03-recipe-detail.png)
*Recipe detail: nutrition per serving, utensils, a serving scaler, a tap-to-check ingredient list, and steps with built-in timers.*

![Step-by-step cooking mode](docs/screenshots/04-cooking-mode.png)
*Cooking Mode: one step at a time, with the ingredients that step needs, the technique and heat level, what to look for, and a step timer.*

<p align="center">
  <img src="docs/screenshots/05-mobile-viewport.png" alt="Lutong Pinoy on a mobile viewport" width="320">
</p>
<p align="center"><em>The standalone <code>/app</code> route at phone width (390 × 844), with bottom navigation.</em></p>

## What the demo covers

- **110 Filipino recipes** across Breakfast, Lunch & Dinner, Merienda, and Desserts. Each recipe is tagged by region (Luzon, Visayas, Mindanao, or nationwide) and budget tier (Tipid, Everyday, Handaan), and comes with its own dish photo.
- **Search and filters** by dish name or ingredient, course, budget, under-30-minute recipes, high protein, batch-prep friendly, and favorites.
- **Recipe detail** with nutrition, utensils, a serving scaler that keeps kitchen-friendly fractions, a checkable ingredient list, and inline step timers.
- **Cooking Mode**, a step-by-step view that labels each step's Filipino technique (babad, gisa, pakulo, prito, and so on), shows the heat level and visual cues, and lists only the ingredients that step needs.
- **Meal planner and Palengke list.** Plan a week of meals, then generate a grocery list grouped by wet-market section.
- **Kusina Notes and kitchen timers.** Save per-dish notes and run several timers at once.
- **Multi-device preview** with eight presets from `devices.json` (three phones, two tablets, three foldable states), plus portrait/landscape rotation and fold/unfold toggles.
- **Installable PWA.** The app shell and recipe catalog are cached for offline use, and dish photos are cached as you view them.

## Stack

- React 19 + TypeScript
- Vite 6, with `vite-plugin-pwa` (Workbox) for the service worker and manifest
- `lucide-react` icons, plain CSS with design tokens (`src/styles/tokens.css`)
- Hosted on Netlify as a static single-page app

## Project structure

```
├── devices.json            # Device frame presets for the showcase
├── site.config.json        # App name, Play Store link, badge visibility
├── netlify.toml            # Build command, SPA redirect, cache headers
├── index.html
├── public/
│   ├── assets/             # App icons, mascot, timer chime
│   ├── data/recipes.json   # 110-recipe catalog
│   └── images/dishes/      # Dish photos (WebP)
├── src/
│   ├── App.tsx             # Routes: "/" showcase, "/app" standalone app
│   ├── components/         # Emulator shell, app shell, shared UI
│   ├── screens/            # Home, Discover, Recipe Detail, Cooking Mode,
│   │                       # Planner, Palengke, Notes, Timers
│   ├── state/              # Demo store (localStorage persistence)
│   ├── styles/
│   └── utils/
└── docs/screenshots/       # Images used in this README
```

## Run locally

Requires Node.js 18 or newer.

```bash
git clone https://github.com/jeanseenivasagam/lutong-pinoy.git
cd lutong-pinoy
npm install
npm run dev        # http://localhost:5173
```

To build and preview the production bundle:

```bash
npm run build      # type-check + build into dist/
npm run preview    # http://localhost:4173
```

Visit `/` for the multi-device showcase and `/app` for the app on its own.

## Configuration

- `site.config.json`: set `showPlayBadge` to `true` once the app is live on Google Play. The "Coming soon" badge then switches to the store badge, linked to `playStoreUrl`.
- `devices.json`: add a device preset (`id`, `name`, `category`, `width`, `height`, `bezelRadius`, `screenRadius`, `cameraStyle`) to make it available in the showcase.

## Author

Jean Rae Seenivasagam · [GitHub](https://github.com/jeanseenivasagam) · [LinkedIn](https://www.linkedin.com/in/jeanseenivasagam/)
