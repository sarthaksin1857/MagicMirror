# MagicMirror² Portrait Pi — Agent Notes

See [DEV_SETUP.md](./DEV_SETUP.md) for local preview (`1080 × 1920` in Chrome DevTools), Pi kiosk details, and deployment scripts.

## Target Display & Layout

- **Monitor:** Dell P2426HE (`1920×1080` native), rotated `90°` via `wlr-randr --output HDMI-A-1 --transform 90` in `~/MagicMirror/installers/kiosk.sh` on `sarsingh@pi.local` → **`1080 × 1920` portrait** (`Scale: 1.0`).
- **4-Row Portrait CSS Grid (`config/custom.css`):**
  - `grid-template-columns: 1fr 1fr`, `grid-template-rows: auto minmax(0, 1fr) auto auto`, `gap: 18px 36px`, `padding: 20px 24px` → `498px` per column and `1032px` full inner width.
  - **Row 1:** `top_left` (`clock`, `MMM-Jast`) | `top_right` (`grid-row: 1 / 3`, `MMM-MyScoreboard`).
  - **Row 2:** `upper_third` (`MMM-Polymarket`) | `top_right` (`MMM-MyScoreboard` continues down).
  - **Row 3 (Full-Width Center Band):** `middle_center` (`grid-column: 1 / -1`, `MMM-CTA-Map` spanning `1032px` × `350px`).
  - **Row 4 (Unified Transit & Weather Footer):** `bottom_left` (`MMM-CTA` train/bus arrivals) | `bottom_right` (`MMM-PirateSkyForecast` Chicago current + 4h hourly + 4-day tiled weather), both `align-self: start` tucked directly under the map.

## Portrait Resizing & Resolution Fix (Dec 2026)

### Why modules can suddenly look smaller after a reboot or unplug

- If the Pi boots before the monitor's HDMI EDID is ready, KMS falls back to `1024×768` (`768×1024` portrait). When the monitor and Pi restart together and EDID succeeds, `wlr-randr` switches back to native `1920×1080` (`1080×1920` portrait).
- Styles tuned while in `768×1024` fallback mode (e.g., `--font-size: 13px`) appear ~30–40% smaller at native `1080×1920`.
- **Prevent fallback:** Ensure `video=HDMI-A-1:1920x1080M@60D` is appended (on the same single line) in `/boot/firmware/cmdline.txt` on the Pi. (Requires `sudo` on the Pi.)

### How sizing is tuned for native `1080 × 1920` in `config/custom.css`

Rather than lowering resolution or using fractional Wayland display scaling, sizing is handled in `config/custom.css` so text stays sharp at native `1080 × 1920` and matches local preview:

- **Root scale:** `--font-size: 18px;`, `--gap-modules: 18px;`, grid `gap: 18px 36px;`, `padding: 20px 24px;`, `header { line-height: 1.25; }`.
- **Relative (`rem`/`em`) modules:** `MMM-Jast` (`--size: 1.35rem`), `.weather` (`1.15em`), `.MMM-CTA` (`1.2em`, `9px` cell padding, `22px` `.cta-mt-10`).
- **Sports (`.MMM-MyScoreboard`, `viewStyle: "smallLogos"`):** Uses fixed `px` rules (`max-width: 400px`) in its own stylesheet, so `custom.css` applies `zoom: 1.22; margin-left: auto;` and overrides `.box-score.smallLogos` to `54px` tall (~`66px` rendered height per game), `38px` logos, `24px` scores, `17px` status text, and `22px` `.league-separator` headers.
- **Polymarket (`.MMM-Polymarket`):** Expanded to `max-width: 100%` with `.pm-category: 13px`, `.pm-question: 23px`, `.pm-option-top` / `.pm-odds-labels: 18px`, `8px` bars, and `80px` `.pm-depth-svg`.
- **CTA Map (`.MMM-CTA-Map`):** Spans `width: 100%` (`1032px`) inside `middle_center`, `mapHeight: "350px"`, `12px` status footer.

## Visually Verifying Changes Locally (Headless Chrome + Playwright)

Don't rely only on HTTP status codes or DOM counts — **always render and inspect a `1080 × 1920` screenshot** before deploying to the Pi:

1. **Check for stale servers first:** Before restarting `npm run server`, check `lsof -iTCP:8080 -sTCP:LISTEN` — an older `node ./serveronly` process won't pick up `config/config.js` or `node_helper.js` changes.
2. **Validate config & syntax:** Run `npm run config:check` and `node --check` on modified module files.
3. **Render with Playwright + local Chrome:** This repo includes `node_modules/playwright` and macOS has `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`. Launch headless Chrome at `viewport: { width: 1080, height: 1920 }`, visit `http://localhost:8080`, collect `console.error` / `pageerror`, assert `getBoundingClientRect()` for non-overlap and `<= 1920` height, save a PNG screenshot (e.g. to the conversation scratch dir), and inspect it visually with `read_file`.
4. **Why visual inspection matters:** Map tile providers can return **`HTTP 200 OK`** with error/watermark images instead of actual map tiles!

## Known Quirks & Gotchas

### Map Tiles (`MMM-CTA-Map`)

- **`tile.openstreetmap.org` blocks `localhost`:** Requests with `Referer: http://localhost:8080/` return `HTTP 200` with `x-blocked` and a placeholder _"Access Blocked — Tile Usage Policy"_ PNG.
- **CartoDB requires an API key:** `basemaps.cartocdn.com` returns `HTTP 200` with an _"API KEY REQUIRED"_ watermark PNG without a key.
- **Working dark basemap:** **Esri World Dark Gray Canvas** (`World_Dark_Gray_Base` + optional `World_Dark_Gray_Reference` overlay, `maxZoom: 16`) requires no API key, works cleanly from `localhost` and Electron/Wayland on the Pi, and renders natively dark without CSS color inversion.

### MagicMirror Module Loading & GTFS-Realtime

- **Asset paths (`js/loader.js`):** Any path containing `/` in `getScripts()` or `getStyles()` is treated as web-root-relative unless wrapped in `this.file(...)` (e.g., `this.file("node_modules/leaflet/dist/leaflet.js")`).
- **CTA GTFS-RT payload (`VehiclePositions.json`):** Uses snake_case keys (`vehicle.trip.route_id`, `vehicle.position.{latitude,longitude,bearing}`, `vehicle.vehicle.{id,label}`). L trains omit `bearing`. For buses, top-level `entity.id` is only a sequential feed index — always key trails by `${type}:${vehicle.vehicle.id}`.
- **Secret separation:** Keep all API keys in `config/config.env` (gitignored) and reference them via `${VAR_NAME}` in `config/config.js` (also keep `config/config.env.sample` updated with key names).

## Internal Custom Modules (Private Repos)

`/modules/*` is gitignored in this parent repo. Custom internal modules live as standalone private GitHub repos under `sarthaksin1857` (SSH remote `origin`, branch `main`):

- `modules/MMM-Polymarket` → `git@github.com:sarthaksin1857/MMM-Polymarket.git`
- `modules/MMM-PagerDuty` → `git@github.com:sarthaksin1857/MMM-PagerDuty.git`
- `modules/MMM-CTA-Map` → `git@github.com:sarthaksin1857/MMM-CTA-Map.git`
- `modules/MMM-SinricPages` → `git@github.com:sarthaksin1857/MMM-SinricPages.git`
- `modules/MMM-LiveStocks` → `git@github.com:sarthaksin1857/MMM-LiveStocks.git`
- `modules/MMM-LinksysNet` → `git@github.com:sarthaksin1857/MMM-LinksysNet.git`
- `modules/MMM-FlightRadar` → `git@github.com:sarthaksin1857/MMM-FlightRadar.git`
- `modules/MMM-NextUp` → `git@github.com:sarthaksin1857/MMM-NextUp.git`
- `modules/MMM-AmbientArt` → `git@github.com:sarthaksin1857/MMM-AmbientArt.git`
- `modules/MMM-GameDay` → `git@github.com:sarthaksin1857/MMM-GameDay.git`
- `modules/MMM-MiniSpotify` → `git@github.com:sarthaksin1857/MMM-MiniSpotify.git`
- `modules/MMM-HackerNews` → `git@github.com:sarthaksin1857/MMM-HackerNews.git`
- `modules/MMM-SkyCycle` → `git@github.com:sarthaksin1857/MMM-SkyCycle.git`

## Syncing to the Pi Safely

- **Full config sync:** `./sync-to-pi.sh` rsyncs all of `config/` (`config.js`, `custom.css`, `config.env`), runs `npm run config:check` on the Pi, and restarts `cage`.
- **CSS-only sync:** When `config/config.js` locally has work-in-progress modules not yet installed on the Pi, sync only `config/custom.css`:
  ```sh
  rsync -avz config/custom.css sarsingh@pi.local:~/MagicMirror/config/custom.css
  ssh sarsingh@pi.local "cd ~/MagicMirror && npm run config:check && pkill -x cage || true"
  ```
- **Syncing new/updated modules:** `./sync-to-pi.sh` does **not** sync `modules/`. Sync the module directory excluding macOS `node_modules` and install dependencies on the Pi:
  ```sh
  rsync -avz --exclude '.DS_Store' --exclude 'node_modules' modules/<MODULE>/ sarsingh@pi.local:~/MagicMirror/modules/<MODULE>/
  ssh sarsingh@pi.local "cd ~/MagicMirror/modules/<MODULE> && npm install --omit=dev"
  ```
- **Verify Pi after restart:**
  ```sh
  ssh sarsingh@pi.local "pgrep -a cage && WAYLAND_DISPLAY=wayland-0 XDG_RUNTIME_DIR=/run/user/\$(id -u) wlr-randr | grep -E 'current|Transform|Scale' && tail -n 25 /tmp/cage.log"
  ```
