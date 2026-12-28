# ![MagicMirror²: The open source modular smart mirror platform.](.github/header.png)

## Portrait Raspberry Pi 3B Dashboard Setup

This fork powers a vertical **`1080 × 1920`** smart mirror running on a **Raspberry Pi 3 Model B** (904 MB RAM, 64-bit Raspberry Pi OS) driving a rotated **Dell P2426HE** display via `cage` (Wayland kiosk) + Electron (`--ozone-platform=wayland --disable-gpu`).

See [DEV_SETUP.md](./DEV_SETUP.md) for local preview/deployment commands and [AGENTS.md](./AGENTS.md) for deep architecture and debugging notes. All secrets stay in gitignored `config/config.env` (see [config/config.env.sample](./config/config.env.sample)).

### Layout, Presets & Pages (`config/config.js` & `config/custom.css`)

- **Dynamic 4/5-Row Portrait Grid (`1080 × 1920`):**
  - **Top Left (`top_left`):** `clock`, `MMM-SkyCycle` (sunrise/sunset/moon), `MMM-LiveStocks` (live Yahoo Finance WebSocket tickers)
  - **Top Right (`top_right`, spans rows 1–2):** `MMM-MyScoreboard` _or_ stacked `MMM-NextUp` (Google Calendar) + `MMM-HackerNews`
  - **Upper Left (`upper_third`):** `MMM-Polymarket` ↔ `MMM-PagerDuty`
  - **Collapsible Strip (`lower_third`):** `MMM-MiniSpotify` (full-width Spotify strip + background Nanoleaf Shapes album-color sync)
  - **Center Band (`middle_center`):** `MMM-FlightRadar` (`opendata.adsb.fi` with `api.adsb.lol` failover) ↔ `MMM-CTA-Map` ↔ `MMM-LinksysNet`
  - **Bottom Footer (`bottom_left` | `bottom_right`):** `MMM-CTA` (bus/train arrivals) | `MMM-PirateSkyForecast` ↔ `MMM-MyPlex`
- **Day-of-Week Schedule Presets (`MMM-SinricPages`):**
  - **Workday (Mon–Fri `09:00`):** PagerDuty, Next Up, Hacker News, Mini Spotify, Flight Radar, Weather
  - **Weekend (Sat–Sun `09:00`):** Polymarket, Sports Scores, CTA Live Map, Weather
  - **Evening (Daily `18:00`):** Polymarket, Sports Scores, Mini Spotify, Flight Radar, Plex Recently Added
- **Full-Screen Pages (`MMM-pages`):**
  - **Page 0:** Dashboard · **Page 1:** `MMM-OnSpotify` · **Page 2:** `MMM-AmbientArt` (Cleveland Museum of Art CC0) · **Page 3:** `MMM-GameDay`

### Remote Control, Presence & Away-From-Home Access

- **Phone Remote UI:** `http://<pi-ip>:8080/remote` (pages, presets, widget swap-group toggles, HDMI display power, automation pause, Nanoleaf power & album-color sync).
- **Voice Control:** Sinric Pro (`MMM-SinricPages`) for Alexa / Google Home page switching and display power.
- **Wi-Fi Presence & Quiet Hours:** `MMM-LinksysNet` polls the Linksys EA7300 every 15s (across both 2.4 GHz and 5 GHz bands) to auto-sleep HDMI after 10 min away or during `00:00–09:00` quiet hours. Set iOS **Private Wi-Fi Address** to **Fixed** (or **Off**) on home SSIDs and list each band's MAC in `presence.targetMacs`.
- **Away-From-Home Access (Tailscale):** An always-on **Apple TV** runs the official Tailscale app as a **Subnet Router** (advertising the home LAN subnet with key expiry disabled) and optional **Exit Node**, providing zero-port-forward remote access to `/remote`, SSH, router admin, and SMB shares from cellular or travel Wi-Fi.

### Raspberry Pi 3B Reliability & Memory Optimizations

- **Renderer Crash Auto-Recovery ([js/electron.js](./js/electron.js)):** Listens for `render-process-gone` and automatically recreates `mainWindow` after 3s so an OOM/renderer crash never leaves a permanent black screen.
- **Daily Clean Refresh (Pi Crontab):** `59 8 * * * /usr/bin/pkill -x cage || true` restarts `cage` 1 minute before the 9:00 AM wake schedule to reset Chromium memory daily without flashing the display overnight.
- **Idle Service Cleanup:** `pm2-sarsingh.service` disabled (kiosk runs via `tty1` + `cage`), freeing ~60 MB RAM.
- **Pi 3B Memory & CPU Tuning:**
  - Hidden swapped modules use `display: none !important`; Page 2 (`MMM-AmbientArt`) and Page 3 (`MMM-GameDay`) lazy-load on reveal and release bitmaps on `suspend()`, with ESPN logos resized via ESPN's combiner.
  - `MMM-MyPlex` (forked at `sarthaksin1857/MMM-MyPlex`) transcodes posters via `/photo/:/transcode?width=330&height=495` and skips hidden slide/poll timers.
  - `MMM-OnSpotify` disables hidden polling, multi-layer blurs, and Vibrant Web Workers; `MMM-PirateSkyForecast` uses static colored SVGs (`useAnimatedIcons: false`); `updatenotification` is disabled; infinite 60fps CSS animations and software `filter: blur`/`drop-shadow` passes are removed across modules.
  - `MMM-SinricPages` disables Sinric Pro local UDP/mDNS (`localControl: false, mdns: false`) and throttles the SDK queue loop from `10ms` to `150ms`.

---

## Upstream MagicMirror² Info

<p style="text-align: center">
  <a href="https://choosealicense.com/licenses/mit">
  <img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License">
 </a>
 <img src="https://img.shields.io/github/actions/workflow/status/magicmirrororg/magicmirror/automated-tests.yaml" alt="GitHub Actions">
 <img src="https://img.shields.io/github/check-runs/magicmirrororg/magicmirror/master" alt="Build Status">
 <a href="https://github.com/MagicMirrorOrg/MagicMirror">
  <img src="https://img.shields.io/github/stars/magicmirrororg/magicmirror?style=social" alt="GitHub Stars">
 </a>
</p>

**MagicMirror²** is an open source modular smart mirror platform. With a growing list of installable modules, the **MagicMirror²** allows you to convert your hallway or bathroom mirror into your personal assistant. **MagicMirror²** is built by the creator of [the original MagicMirror](https://michaelteeuw.nl/tagged/magicmirror) with the incredible help of a [growing community of contributors](https://github.com/MagicMirrorOrg/MagicMirror/graphs/contributors).

MagicMirror² focuses on a modular plugin system and uses [Electron](https://www.electronjs.org/) as an application wrapper. So no more web server or browser installs necessary!

![Animated demonstration of MagicMirror²](https://magicmirror.builders/img/demo.gif)

## Documentation

For the full documentation including **[installation instructions](https://docs.magicmirror.builders/getting-started/installation.html)**, please visit our dedicated documentation website: [https://docs.magicmirror.builders](https://docs.magicmirror.builders).

## Links

- Website: [https://magicmirror.builders](https://magicmirror.builders)
- Documentation: [https://docs.magicmirror.builders](https://docs.magicmirror.builders)
- Forum: [https://forum.magicmirror.builders](https://forum.magicmirror.builders)
  - Technical discussions: <https://forum.magicmirror.builders/category/11/core-system>
- Discord: [https://discord.gg/J5BAtvx](https://discord.gg/J5BAtvx)
- Blog: [https://michaelteeuw.nl/tagged/magicmirror](https://michaelteeuw.nl/tagged/magicmirror)
- Donations: [https://magicmirror.builders/#donate](https://magicmirror.builders/#donate)

## Contributing Guidelines

Contributions of all kinds are welcome, not only in the form of code but also with regards to

- bug reports
- documentation
- translations

For the full contribution guidelines, check out: [https://docs.magicmirror.builders/about/contributing.html](https://docs.magicmirror.builders/about/contributing.html)

## Enjoying MagicMirror? Consider a donation!

MagicMirror² is Open Source and free. That doesn't mean we don't need any money.

Please consider a donation to help us cover the ongoing costs like webservers and email services.
If we receive enough donations we might even be able to free up some working hours and spend some extra time improving the MagicMirror² core.

To donate, please follow [this](https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=G5D8E9MR5DTD2&source=url) link.

<p style="text-align: center">
  <a href="https://forum.magicmirror.builders/topic/728/magicmirror-is-voted-number-1-in-the-magpi-top-50">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://magicmirror.builders/img/magpi-best-watermark.png">
      <img src="https://magicmirror.builders/img/magpi-best-watermark-custom.png" width="150" alt="MagPi Top 50">
    </picture>
  </a>
</p>
