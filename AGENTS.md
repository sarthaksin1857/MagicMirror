# MagicMirror² Portrait Pi — Architecture, Operations & Debugging Guide

See [DEV_SETUP.md](./DEV_SETUP.md) for local preview (`1080 × 1920` in Chrome DevTools), Pi kiosk details, and deployment scripts.

> **Security & Privacy:** This parent repo (`sarthaksin1857/MagicMirror`) is **public**. Never commit secrets, passwords, tokens, or personal street addresses into tracked files. Keep all credentials in `config/config.env` (gitignored) and mirror only variable names in `config/config.env.sample`.

---

## 1. Hardware, Display & Portrait CSS Grid (`1080 × 1920`)

- **Host:** Raspberry Pi 3 (`sarsingh@pi.local`), running MagicMirror² inside `cage` (Wayland kiosk) via `~/MagicMirror/installers/kiosk.sh`.
- **Monitor:** Dell P2426HE (`1920×1080` native), rotated `90°` via `wlr-randr --output HDMI-A-1 --transform 90` → **`1080 × 1920` portrait** (`Scale: 1.0`).
- **Prevent EDID Fallback:** If the Pi boots before HDMI EDID is ready, KMS falls back to `1024×768` (`768×1024` portrait), making native `1080×1920` typography look wrong later. Keep `video=HDMI-A-1:1920x1080M@60D` appended on the single line in `/boot/firmware/cmdline.txt` on the Pi.
- **Dynamic 4/5-Row Portrait Grid (`config/custom.css`):**
  - `grid-template-columns: 1fr 1fr`, `gap: 18px 36px`, `padding: 20px 24px` → `498px` per column, `1032px` full inner width, root `--font-size: 18px`.
  - **Row 1:** `top_left` (`clock`, `MMM-SkyCycle`, `MMM-LiveStocks`) | `top_right` (`grid-row: 1 / 3`, `MMM-MyScoreboard` _or_ stacked `MMM-NextUp` + `MMM-HackerNews`).
  - **Row 2:** `upper_third` (`MMM-Polymarket` ↔ `MMM-PagerDuty`) | `top_right` continues down.
  - **Optional Row 3 (Collapsible Full-Width Strip):** `lower_third` (`MMM-MiniSpotify`, `1032 × 142px`). Uses `body:has(.region.lower.third .module:not(.hidden))` so when hidden (Evening/Weekend), `lower_third` is `display: none` and the grid reverts to 4 rows with **zero ghost row-gap**.
  - **Center Full-Width Band (`middle_center`, `1032 × ~365px`):** `MMM-CTA-Map` ↔ `MMM-FlightRadar` ↔ `MMM-LinksysNet`. Has `isolation: isolate` so Leaflet panes (`z-index: 200–650`) never bleed over full-screen overlays.
  - **Bottom Footer (`bottom_left` | `bottom_right`, `align-self: start`):** `MMM-CTA` (train/bus arrivals) | `MMM-PirateSkyForecast` ↔ `MMM-MyPlex`.
  - **Full-Screen Overlays (`fullscreen_above`, `z-index: 2000`):**
    - Page 0: Basic Dashboard
    - Page 1: `MMM-OnSpotify` (`zoom: 2.9`)
    - Page 2: `MMM-AmbientArt` (Cleveland Museum of Art CC0 portrait gallery)
    - Page 3: `MMM-GameDay` (full-screen NFL / EPL / La Liga / UCL scoreboard)
    - Always ensure every full-screen module is listed in `.region.fullscreen.above:has(.<Mod>:not(.hidden)) { background: #000000; }` and has `.<Mod>.module.hidden { display: none !important; }`.

---

## 2. Automation, Presets, Voice Control & Phone Remote (`MMM-SinricPages`)

- **Phone Remote UI:** `http://pi.local:8080/remote` (`modules/MMM-SinricPages/remote.html`).
  - REST API:
    - `GET /remote/api/state` — current page, modules, display power, presence & schedule state
    - `POST /remote/api/page` `{ page }` — switch `MMM-pages` page (`0..3`)
    - `POST /remote/api/module` `{ identifier, visible }` — toggle individual widget (enforces `swapGroups`)
    - `POST /remote/api/preset` `{ id }` — apply `workday` / `weekend` / `evening` preset
    - `POST /remote/api/display` `{ on }` — toggle HDMI monitor via `wlr-randr`
    - `POST /remote/api/automation` `{ enabled }` — pause/resume auto-sleep & schedule
    - `GET/POST /minispotify/api/nanoleaf` — read/toggle Nanoleaf Shapes power & Spotify album-color sync
- **Voice Control (Alexa on Sonos Arc Ultra + Google Home):** Uses Sinric Pro (`sinricpro@6.1.0` outbound WebSocket) for `SINRIC_NOW_PLAYING_DEVICE_ID` (Page 1 ↔ Page 0) and `SINRIC_DISPLAY_DEVICE_ID` (HDMI on/off).
  - **Important:** Do **not** leave a local Mac `npm run server` running while the Pi is online—both will contend for the same Sinric Pro WebSocket device sessions.
- **Day-of-Week Schedule Presets (`config/config.js`):**
  - **Workday (Mon–Fri, `09:00`):** `MMM-PagerDuty`, `MMM-NextUp`, `MMM-HackerNews`, `MMM-MiniSpotify`, `MMM-FlightRadar`, `MMM-PirateSkyForecast`
  - **Weekend (Sat–Sun, `09:00`):** `MMM-Polymarket`, `MMM-MyScoreboard`, `MMM-CTA-Map`, `MMM-PirateSkyForecast` (hides `MMM-MiniSpotify`)
  - **Evening (Daily, `18:00`):** `MMM-Polymarket`, `MMM-MyScoreboard`, `MMM-MiniSpotify`, `MMM-FlightRadar`, `MMM-MyPlex`
  - **Override preservation:** `node_helper.js` keeps `lastScheduledPresetId` (time boundary) separate from `activePresetId` (currently active/manual preset) so manual taps on `/remote` are never reverted on subsequent presence ticks. Returning from Pages 1–3 to Page 0 re-applies `activePresetId`.
  - **Multi-group `swapGroups`:** `MMM-SinricPages.js` uses `.filter()` (not `.find()`) across `swapGroups` so `["MMM-MyScoreboard", "MMM-NextUp"]` and `["MMM-MyScoreboard", "MMM-HackerNews"]` allow `MMM-NextUp` and `MMM-HackerNews` to stack together in `top_right` while both hide when `MMM-MyScoreboard` is shown.
- **Wi-Fi Presence Auto-Sleep & Quiet Hours:**
  - `MMM-LinksysNet` broadcasts `LINKSYS_PRESENCE` every 15s (even when hidden) → `MMM-SinricPages` watches target phone name/MAC.
  - Sleeps HDMI after `awayTimeoutMinutes: 10` away or during quiet hours (`00:00`–`09:00`); wakes automatically when home outside quiet hours.
  - Only edge transitions fire `wlr-randr`, so manual voice/phone power toggles are respected until the next transition.
  - Because `wlr-randr --off` only sleeps HDMI, the Pi backend (Sinric Pro, phone remote, Nanoleaf sync, Linksys polling) stays running 24/7.

---

## 3. Local LAN & Hardware Integrations

### Linksys EA7300 JNAP (`MMM-LinksysNet`)

- Auth: `X-JNAP-Authorization: Basic base64("admin:" + LINKSYS_PASSWORD)`.
- Working actions: `core/GetDeviceInfo`, `router/GetWANStatus3`, `router/GetEthernetPortConnections`, `devicelist/GetDevices` (**not** `GetDevices3`), `networkconnections/GetNetworkConnections`, `diagnostics/GetSysinfoData`.
- **Throughput counters:** In `GetSysinfoData`, `br0` `TX bytes` = apartment Download, `RX bytes` = apartment Upload.
- **Latency:** Use ICMP `ping` via `execFile` (`-W 2000` ms on macOS, `-W 2` sec on Linux)—HTTPS `fetch()` adds ~700ms TLS overhead on a Pi 3.
- **Sonos deduplication:** Sonos speakers expose multiple MACs sharing the same 12-char Sonos ID (`Sonos-<ID>` / `RINCON_<ID>`); merge active connections by Sonos ID and rank descriptive names above generic fallbacks.
- **Continuous polling:** Don't halt `node_helper` polling on `LINKSYS_SUSPEND` (a second browser client can fire `suspend()` on the shared `instanceId`, freezing updates); continuous 15s LAN polling also keeps presence detection and throughput sparkline history ready instantly.

### Nanoleaf Shapes Album-Color Sync (`MMM-MiniSpotify`)

- Local REST API on `<NANOLEAF_HOST>:16021/api/v1/<NANOLEAF_AUTH_TOKEN>`.
- **Pairing:** Hold the Nanoleaf controller power button 5–7s until LEDs flash, then within 30s run `POST http://<NANOLEAF_HOST>:16021/api/v1/new` and store `auth_token` in `config/config.env`.
- **Safety invariant:** `PUT /effects` turns panels **on** if they are off! Always check `GET /state/on` before and right prior to sending a `display` effect; if `value !== true`, do nothing.
- **Color extraction:** Uses pure-JS `jpeg-js` (zero native builds on Pi 3 ARM) on Spotify's `64×64` album thumbnail. Requires pixel-dominance thresholds (`>= 25%` of primary bin count and `>= 2%` image share) so stray JPEG shadow noise never turns dark/moody covers into unrelated neon colors. Uses Nanoleaf's native Highlight plugin UUID (`70b7c636-6bf8-491f-89c1-f4103508d642`, `command: "display"`, `mainColorProb: 55`) so saved scenes and brightness remain untouched.
- **Background sync:** Even when `MMM-MiniSpotify` is hidden (Evening/Weekend or Full-Screen Spotify) or the monitor is asleep, its `node_helper` polls Spotify every ~8s so Nanoleaf color sync keeps working seamlessly.

---

## 4. Known API Quirks & UI Gotchas

- **Zero-flicker modules:** Never call `this.updateDom(200)` on frequent polls (MagicMirror fades out, destroys, and rebuilds the entire module). Create a persistent DOM shell once in `getDom()` and patch values/SVG attributes in-place; animate only rotating card containers with CSS transitions.
- **Map tiles (`MMM-CTA-Map`, `MMM-FlightRadar`):**
  - `tile.openstreetmap.org` blocks `localhost` (returns HTTP 200 with a placeholder PNG).
  - `basemaps.cartocdn.com` returns HTTP 200 with an "API KEY REQUIRED" watermark PNG.
  - **Use Esri World Dark Gray Canvas** (`World_Dark_Gray_Base` + `World_Dark_Gray_Reference`, `maxZoom: 16`) — no key, native dark, works on localhost and Pi Electron.
- **Asset paths (`js/loader.js`):** Any path containing `/` in `getScripts()` or `getStyles()` is web-root-relative unless wrapped in `this.file(...)` (e.g., `this.file("node_modules/leaflet/dist/leaflet.js")`).
- **CTA GTFS-RT (`MMM-CTA-Map`):** Uses snake_case keys (`vehicle.trip.route_id`, `vehicle.position.{latitude,longitude,bearing}`, `vehicle.vehicle.{id,label}`). L trains omit `bearing`. Key bus trails by `${type}:${vehicle.vehicle.id}` (top-level `entity.id` is sequential).
- **Museum Art (`MMM-AmbientArt`):** `www.artic.edu/iiif/2/` blocks Chromium `<img>` loads via Cloudflare WAF; use **Cleveland Museum of Art CC0 Open Access** (`openaccess-api.clevelandart.org` → `openaccess-cdn.clevelandart.org`), filtering by `height / width >= 0.85` for portrait framing.
- **ESPN Scoreboard (`MMM-GameDay`):** Omit `?dates=...` on ESPN scoreboard URLs (`football/nfl`, `soccer/eng.1`, `soccer/esp.1`, `soccer/uefa.champions`) to reliably fetch the active week/matchday slate.
- **Flight Radar (`MMM-FlightRadar`):** Uses `https://opendata.adsb.fi/api/v2/lat/{lat}/lon/{lng}/dist/{radiusNm}` as primary free zero-key ADS-B feed with automatic failover and per-provider `429` backoff to `https://api.adsb.lol/v2/point/{lat}/{lng}/{radiusNm}`.
- **Calendar (`MMM-NextUp`):** Reuses MagicMirror's root `node-ical` package (no extra `npm install`). Requires `.ics` feeds (Google Calendar web `embed` / `cid` links are HTML pages and won't parse).
- **Plex (`MMM-MyPlex`):** Shared servers hide "View XML"; use Plex PIN OAuth (`https://plex.tv/api/v2/pins?strong=true`) + `/api/v2/resources` to obtain the token and direct HTTPS host.
- **Known third-party noise:** `MMM-OnSpotify` may log `TypeError: Cannot read properties of undefined (reading 'toLocaleUpperCase')` when Spotify is idle on Page 0; unrelated to custom modules.

---

## 5. Visual Verification (Headless Chrome + Playwright)

Always render and inspect a **`1080 × 1920` screenshot** before considering UI changes done:

1. **Syntax & config check:** Run `node --check` on modified JS files and `npm run config:check`.
2. **Test against `http://pi.local:8080`** (preferred so you don't collide with Sinric Pro on the Pi) or a temporary local `npm run server` (check `lsof -iTCP:8080 -sTCP:LISTEN` first, and stop it afterward).
3. **Playwright gotcha:** Do **not** use `waitUntil: "networkidle"`—Socket.IO and Yahoo Finance WebSockets stay open indefinitely. Use `waitUntil: "domcontentloaded"` followed by an ~8s settle wait before calling `/remote/api/*` so Socket.IO and `MMM-pages` finish mounting.
4. **Verify visually:** Launch local Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`) at `viewport: { width: 1080, height: 1920 }`, assert `getBoundingClientRect()` non-overlap and `bottom <= 1920`, save PNGs to the scratch directory, and inspect them with `read_file`.

---

## 6. How to Add a New Custom Module

1. Create `modules/MMM-<Name>/` with `package.json`, `.gitignore` (`node_modules/`, `.DS_Store`), `MMM-<Name>.js`, `MMM-<Name>.css`, optional `node_helper.js`, and `README.md`.
2. Add the module entry to `config/config.js` (and `swapGroups` / `schedule.presets` / `MMM-pages` as needed).
3. Add a friendly label to `MODULE_LABELS` in `modules/MMM-SinricPages/MMM-SinricPages.js`.
4. Add any new secret variable names to `config/config.env` (real value) and `config/config.env.sample` (blank key).
5. Sync module to Pi (excluding macOS `node_modules` and `.git`), install dependencies on Pi if `package.json` has any, then run `./sync-to-pi.sh`:
   ```sh
   rsync -avz --exclude '.DS_Store' --exclude 'node_modules' --exclude '.git' modules/<MODULE>/ sarsingh@pi.local:~/MagicMirror/modules/<MODULE>/
   ssh sarsingh@pi.local "cd ~/MagicMirror/modules/<MODULE> && npm install --omit=dev"
   ./sync-to-pi.sh
   ```
6. Create its standalone private repo under `sarthaksin1857` and list it in Section 7 below:
   ```sh
   cd modules/<MODULE> && git init -b main && git add . && git commit -m "Initial commit"
   gh repo create sarthaksin1857/<MODULE> --private --source=. --remote=origin --push
   ```

---

## 7. Internal Custom Modules (Private Repos)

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
- `modules/MMM-MyPlex` (fork) → `git@github.com:sarthaksin1857/MMM-MyPlex.git` (poster transcoding + hidden timer guard)

---

## 8. Syncing & Debugging Cheat Sheet

- **Full config sync & Pi restart:** `./sync-to-pi.sh` (rsyncs `config/`, runs `npm run config:check` on Pi, restarts `cage`).
- **CSS-only sync:**
  ```sh
  rsync -avz config/custom.css sarsingh@pi.local:~/MagicMirror/config/custom.css
  ssh sarsingh@pi.local "cd ~/MagicMirror && npm run config:check && pkill -x cage || true"
  ```
- **Restart kiosk on Pi:** `ssh sarsingh@pi.local "pkill -x cage || true"`
- **Check display resolution, rotation & logs:**
  ```sh
  ssh sarsingh@pi.local "pgrep -a cage && WAYLAND_DISPLAY=wayland-0 XDG_RUNTIME_DIR=/run/user/\$(id -u) wlr-randr | grep -E 'current|Transform|Scale' && tail -n 30 /tmp/cage.log"
  ```
- **Inspect live remote, preset, presence & Nanoleaf state:**
  ```sh
  curl -s http://pi.local:8080/remote/api/state | jq .
  curl -s http://pi.local:8080/minispotify/api/nanoleaf | jq .
  ```
- **Note on Husky `lint-staged`:** Committing in the parent `MagicMirror` repo runs `eslint --fix` + `prettier --write` on staged files; if `config/config.js` is reformatted, re-run `./sync-to-pi.sh` if needed to keep Pi byte-identical.
