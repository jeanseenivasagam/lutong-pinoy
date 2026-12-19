<p align="center">
  <img src="docs/app-icon-rounded.png" alt="Lutong Pinoy app icon" width="96" height="96">
</p>

<h1 align="center">Lutong Pinoy: Web Demo</h1>

<p align="center">
  <a href="https://play.google.com/store/apps/details?id=ph.lutongpinoy.ap"><img src="public/google-play-badge.png" alt="Get it on Google Play" height="60"></a>
</p>

<p align="center">
  <strong>Download now on Google Play:</strong> <a href="https://play.google.com/store/apps/details?id=ph.lutongpinoy.ap">Lutong Pinoy</a><br>
  <strong>Live demo:</strong> <a href="https://lutong-pinoy-demo.vercel.app">Lutong Pinoy - Demo App</a>
</p>

Lutong Pinoy (`ph.lutongpinoy.ap`) is an offline Filipino recipe and meal-planning app for Android. This repository is its web demo: a browser version of the app's screens, shown inside switchable phone, tablet, and foldable frames, so you can try it without installing anything.

The Android app is out now: [download it on Google Play](https://play.google.com/store/apps/details?id=ph.lutongpinoy.ap). The demo runs entirely in the browser, with no backend. The recipe catalog and photos are bundled, and anything you change is saved to `localStorage`.

## Screenshots

From the Lutong Pinoy Android app (v2.1). The web demo is a browser version of its main screens.

<p align="center">
  <img src="docs/screenshots/01-recipe-library-desktop.png" alt="110 authentic Filipino recipes, shown on a laptop" width="100%">
</p>

<p align="center">
  <img src="docs/screenshots/02-cooking-timers-phone.png" alt="Built-in step cooking timers on a phone" width="32%">
  <img src="docs/screenshots/03-meal-planner-phone.png" alt="Weekly meal planner and serving scaler on a phone" width="32%">
  <img src="docs/screenshots/04-palengke-list-phone.png" alt="Palengke-ready grocery list on a phone" width="32%">
</p>

<p align="center">
  <img src="docs/screenshots/05-recipe-detail-tablet.png" alt="Step-by-step recipe detail with nutrition on a tablet" width="49%">
  <img src="docs/screenshots/06-light-dark-theme-tablet.png" alt="Light and dark theme on a tablet" width="49%">
</p>

## What the demo covers

- **110 Filipino recipes** across Breakfast, Lunch & Dinner, Merienda, and Desserts. Each recipe is tagged by region (Luzon, Visayas, Mindanao, or nationwide) and budget tier (Tipid, Everyday, Handaan), and comes with its own dish photo.
- **Search and filters** by dish name or ingredient, course, budget, under-30-minute recipes, high protein, batch-prep friendly, and favorites.
- **Recipe detail** with nutrition, utensils, a serving scaler that keeps kitchen-friendly fractions, a checkable ingredient list, and inline step timers.
- **Cooking Mode**, a step-by-step view that labels each step's Filipino technique (babad, gisa, pakulo, prito, and so on), shows the heat level and visual cues, and lists only the ingredients that step needs.
- **Meal planner and Palengke list.** Plan a week of meals, then generate a grocery list grouped by wet-market section.
- **Kusina Notes and kitchen timers.** Save per-dish notes and run several timers at once.
- **Multi-device preview** with eight presets from `devices.json` (three phones, two tablets, three foldable states), plus portrait/landscape rotation and fold/unfold toggles.
- **Light and dark mode.** One switch changes the page and the app preview together. It follows your system setting at first, then remembers your choice.
- **Installable PWA.** The app shell and recipe catalog are cached for offline use, and dish photos are cached as you view them.

## Stack

- React 19 + TypeScript
- Vite 6, with `vite-plugin-pwa` (Workbox) for the service worker and manifest
- `lucide-react` icons, plain CSS with design tokens (`src/styles/tokens.css`)
- Hosted on Vercel as a static single-page app

## Project structure

```
├── devices.json            # Device frame presets for the showcase
├── site.config.json        # App name, Play Store link, privacy and contact links
├── vercel.json             # Build settings, SPA rewrite, cache headers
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
│   ├── state/              # Demo store and theme (localStorage persistence)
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

- `site.config.json`: `playStoreUrl` is where every "Get it on Google Play" badge in the demo links.
- `devices.json`: add a device preset (`id`, `name`, `category`, `width`, `height`, `bezelRadius`, `screenRadius`, `cameraStyle`) to make it available in the showcase.

## Author

Jean Rae Seenivasagam · [GitHub](https://github.com/jeanseenivasagam) · [LinkedIn](https://www.linkedin.com/in/jeanseenivasagam/) · [OnlineJobs.ph](https://v2.onlinejobs.ph/jobseekers/info/1257916)
