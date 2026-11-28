# Lutong Pinoy — Interactive Web Demo (PWA + Device Emulator)

An offline-capable, responsive web demo recreating the native Kotlin/Jetpack Compose **Lutong Pinoy** Android app inside an interactive multi-device emulator (phones, tablets, and foldables).

## Routes
- `/` — Interactive Device Emulator (phone, tablet, and foldable switcher, rotate, fold/unfold, auto-scaled device bezel)
- `/app` — Standalone app-only view (installable offline PWA)

## Updating the Google Play Store Link & Official Badge
1. **Show / Hide Badge**: Edit line 4 (`showPlayBadge`) in `site.config.json` (`false` while in closed testing, `true` once live on Google Play).
2. **Play Store URL**: Edit line 5 (`playStoreUrl`) in `site.config.json`.
3. **Official Google Play Badge**: Located at `public/google-play-badge.png` (also supports `public/google-play-badge.svg`).

## Adding a New Device Preset
Add an entry to the `devices` array in `devices.json`:
```json
{
  "id": "phone-pixel",
  "name": "Pixel 9",
  "category": "phone",
  "width": 412,
  "height": 915,
  "bezelRadius": 48,
  "screenRadius": 36,
  "cameraStyle": "punch-hole"
}
```
Supported `category` values: `"phone"`, `"tablet"`, `"foldable"`.
For foldables, include `"foldState": "folded" | "unfolded"` and `"foldToggleToId": "<paired-device-id>"`.

## Local Development
```bash
npm install
npm run dev
npm run build
```
