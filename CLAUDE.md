# Claude Code Instructions — MagicMirror² Portrait Pi

See [AGENTS.md](./AGENTS.md) for the complete architecture, layout, hardware integrations, API quirks, custom private module repos, visual verification workflow, and Pi debugging commands.

## Quick Essentials

- **Target display:** `1080 × 1920` rotated portrait Dell monitor on `sarsingh@pi.local` (`HDMI-A-1`, `Transform: 90`, `Scale: 1.0`).
- **Never commit secrets or personal addresses:** This repo is public. All API keys/passwords/tokens live exclusively in `config/config.env` (gitignored); keep key names synced in `config/config.env.sample`.
- **Custom modules live in standalone private repos** under `sarthaksin1857/*` (`/modules/*` is gitignored here). `./sync-to-pi.sh` syncs `config/` only—sync modules separately with `rsync --exclude '.DS_Store' --exclude 'node_modules' --exclude '.git'` and run `npm install --omit=dev` on the Pi when dependencies change.
- **Always visually verify UI changes at `1080 × 1920`** using Playwright + local Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) with `waitUntil: "domcontentloaded"` (never `networkidle`, as Socket.IO and live stock WebSockets stay open). Prefer testing against `http://pi.local:8080` so you don't conflict with the Pi's Sinric Pro WebSocket connection.
- **Key live endpoints for debugging:**
  - `http://pi.local:8080/remote` (phone remote UI)
  - `http://pi.local:8080/remote/api/state` (pages, widgets, presence, schedule presets, HDMI power)
  - `http://pi.local:8080/minispotify/api/nanoleaf` (Nanoleaf Shapes power & Spotify album-color sync)
  - `ssh sarsingh@pi.local "tail -n 40 /tmp/cage.log"` (live Pi logs)
- **Critical safety/reliability rules:**
  - Always check Nanoleaf `GET /state/on` before `PUT /effects` (`PUT /effects` powers the panels on if they are off).
  - Use Esri World Dark Gray Canvas tiles (`maxZoom: 16`) for dark Leaflet maps—OSM blocks localhost and CartoDB requires an API key.
  - Patch module DOMs in-place instead of calling `this.updateDom(200)` on frequent polls to avoid full-widget flicker.
  - Keep `lastScheduledPresetId` separate from `activePresetId` in `MMM-SinricPages` so manual remote overrides aren't reverted on presence updates.
