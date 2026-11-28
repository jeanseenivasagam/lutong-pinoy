# Lutong Pinoy — Interactive Web Demo & Multi-Device Showcase

**Lutong Pinoy** is an offline-first Filipino recipe, flexible meal-planning, and kitchen-prep Android application *(currently in 14-day closed testing on Google Play — public release coming soon)*.

This repository hosts the standalone **interactive web demo (PWA)** and **multi-device showcase**, faithfully recreating the native Kotlin / Jetpack Compose app so visitors, recruiters, and testers can explore the full experience instantly on phones, tablets, and foldables.

- **Live Demo (Netlify):** https://lutong-pinoy-demo.netlify.app
- **Standalone App-Only Route:** https://lutong-pinoy-demo.netlify.app/app

![Lutong Pinoy Interactive Showcase](docs/screenshot-preview.png)

---

## Key Features

### Filipino Recipe & Kitchen Experience
- **110 Authentic Bundled Filipino Recipes**: Covers Breakfast, Lunch & Dinner (Pork, Chicken, Beef, Seafood, and Vegetables), Merienda, and Desserts — paired with 110 optimized WebP dish photos and zero backend dependencies.
- **Fast Search & Smart Filters**: Filter instantly by dish name or ingredient, course, `Tipid` budget tier, `Under 30m`, `High Protein`, `Batch Prep`, and `Favorites`.
- **Interactive Recipe Details & Serving Scaler**: 6-metric nutrition breakdown, kitchen utensils, serving scaler with natural kitchen fractions, checkable ingredients, and inline step timers.
- **Hands-Free Step-by-Step Cooking Mode**: Beginner-friendly Filipino technique analyzer (*Babad*, *Gisa*, *Pakulo*, *Prito*, etc.), flame heat indicator, sensory *"What to look for"* cues, and responsive two-pane step ingredients on wide screens.
- **Flexible Weekly Meal Planner**: Combine a guilt-free *Flexible Weekly Pool* with optional calendar day/slot scheduling (*Almusal*, *Tanghalian*, *Merienda*, *Hapunan*), weekly cook goal progress, leftovers tracking, and reusable Filipino weekly templates.
- **Automated Palengke & Grocery List**: Consolidates and scales ingredients across planned meals into 6 Filipino wet-market sections (*Karne & Isda*, *Gulay & Prutas*, *Bigas & Noodles*, *Pampalasa & Sawsawan*, *Pantry & De-Lata*, *Kakanin & Sweets*) plus reusable staple templates.
- **Kusina Notes & Live Timers**: Pin family taste tweaks, check off prep lists, and run concurrent in-tab kitchen timers with presets (*Malasadong Itlog*, *Pakulo*, *Sinaing*, *Adobo Simmer*, *Nilaga*).
- **Local Persistence & Demo Reset**: All user changes persist in browser `localStorage` with a one-click **Reset** button.

### Interactive Multi-Device Web Emulator (`/`) & Offline PWA (`/app`)
- **Responsive Device Presets (`devices.json`)**:
  - **Phones**: Compact (`360×780`), Standard (`390×844`), Large (`430×932`)
  - **Tablets**: 8" Tablet (`800×1280`), 11" Tablet (`834×1194`)
  - **Foldables**: Cover (`280×653`), Unfolded (`673×841`), Flip (`412×914`)
- **Hardware Controls**: Realistic anodized titanium frames with auto-fit scaling, **Portrait / Landscape** rotation, **Fold / Unfold** toggle, **Reset**, and **Full App (`/app`)** view.
- **Installable Offline PWA**: Pre-caches the app shell, recipe catalog, and viewed dish images via Workbox service worker (`vite-plugin-pwa`).

---

## Tech Stack

- **UI & Language**: React 19, TypeScript 5.8
- **Build & PWA**: Vite 6, `vite-plugin-pwa` (Workbox offline caching + Web App Manifest)
- **Icons & Styling**: `lucide-react`, custom Material 3 design tokens (Atsuete terracotta, Pandan green, Turmeric gold, Warm Cream surfaces)
- **Hosting**: Static SPA deployment via Netlify (`netlify.toml`)

---

## Local Development

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Type-check and build production bundle + PWA service worker
npm run build

# Preview the production build locally
npm run preview
```

---

## Configuration Quick Reference

- **Google Play Store Link & Visibility (`site.config.json`)**:
  - Line 4 (`showPlayBadge`): `false` displays the **"Coming Soon on Google Play"** closed-testing badge; set to `true` once live to automatically display `public/google-play-badge.png`.
  - Line 5 (`playStoreUrl`): Prefilled with `https://play.google.com/store/apps/details?id=ph.lutongpinoy.ap`.
- **Add Device Presets (`devices.json`)**: Append a preset object (`id`, `name`, `category`, `width`, `height`, `bezelRadius`, `screenRadius`, `cameraStyle`) to the `devices` array.
- **OnlineJobs.ph Link**: Update `ONLINEJOBS_URL` on line 5 of `src/components/DeveloperProfileCard.tsx`.

---

## Developer & Links

Built by **Jean Rae Seenivasagam** — Full-Stack & Mobile App Developer

- **GitHub:** [github.com/jeanseenivasagam](https://github.com/jeanseenivasagam)
- **LinkedIn:** [linkedin.com/in/jeanseenivasagam](https://www.linkedin.com/in/jeanseenivasagam/)
- **Facebook:** [facebook.com/jeanrae.seenivasagam](https://www.facebook.com/jeanrae.seenivasagam)
- **Email:** [jeanseenivasagam@gmail.com](mailto:jeanseenivasagam@gmail.com)
- **Live Demo:** [lutong-pinoy-demo.netlify.app](https://lutong-pinoy-demo.netlify.app)
