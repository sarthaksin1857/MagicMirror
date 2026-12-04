# MagicMirror² Local Development & Pi Mirror Guide

This guide covers how to preview your exact **Dell P2426HE (Vertical `1080 × 1920`)** Raspberry Pi layout on your Mac and deploy updates to `sarsingh@pi.local`.

---

## 1. Preview on Mac (Exact Pi Layout)

1. Validate your config before starting:
   ```sh
   npm run config:check
   ```
2. Start the MagicMirror server:
   ```sh
   npm run server
   ```
   _(Use `npm run server:watch` if you want auto-restart on file edits.)_
3. Open **http://localhost:8080** in **Google Chrome**.
4. Open DevTools (**`Cmd + Option + I`**) and click the **Device Toolbar icon** (small phone/tablet icon in the top-left corner of DevTools).
5. In the Device Toolbar at the top:
   - Set **Dimensions** to **Responsive** (or save a custom device).
   - Set resolution to **`1080 × 1920`** (native Dell P2426HE portrait).
     - _(If the Pi is running in fallback `1024×768` mode, preview at **`768 × 1024`** instead.)_
   - Set the zoom dropdown to a **fixed percentage** like **`50%`** (avoid **Auto / Fit to window**, which bounces when the bottom ticker scrolls).

### Reloading Changes Locally

- **`config/custom.css` edits:** Hard refresh Chrome (**`Cmd + Shift + R`**) — no server restart needed.
- **`config/config.js` or `node_helper.js` edits:** Restart `npm run server` (`Ctrl + C`, then `npm run server`), then hard refresh Chrome.

---

## 2. 6-Slot Portrait Grid Layout

`config/custom.css` overrides MagicMirror's default absolute regions with a non-overlapping **2-column × 3-row CSS Grid** (+ full-width `bottom_bar` row 4):

| Grid Slot        | MagicMirror `position` | Module(s)                      |
| :--------------- | :--------------------- | :----------------------------- |
| **Top Left**     | `top_left`             | `clock`, `calendar`            |
| **Top Right**    | `top_right`            | `weather` (current + forecast) |
| **Middle Left**  | `upper_third`          | `MMM-Polymarket`               |
| **Middle Right** | `lower_third`          | `MMM-PagerDuty`                |
| **Bottom Left**  | `bottom_left`          | `MMM-CTA`                      |
| **Bottom Right** | `bottom_right`         | `MMM-RAIN-MAP`                 |
| **Bottom Edge**  | `bottom_bar`           | `MMM-Jast`                     |

---

## 3. Deploy Changes to the Pi (`sarsingh@pi.local`)

Whenever you're happy with your local preview of `config/config.js` or `config/custom.css`, push it to the Pi and refresh the monitor with:

```sh
./sync-to-pi.sh
```

This script:

1. Syncs `config/` to `sarsingh@pi.local:~/MagicMirror/config/`.
2. Runs `npm run config:check` on the Pi.
3. Restarts `cage` (`pkill -x cage`), which automatically relaunches MagicMirror on `tty1`.

### If You Add or Update a Module in `modules/`

Sync `modules/` (excluding macOS `node_modules`) and install any npm dependencies on the Pi:

```sh
rsync -avz --exclude 'node_modules' --exclude '.DS_Store' \
  ./modules/ sarsingh@pi.local:~/MagicMirror/modules/

ssh sarsingh@pi.local "cd ~/MagicMirror && npm install --prefix modules/<MODULE_NAME> --omit=dev && pkill -x cage || true"
```

---

## 4. Raspberry Pi Display Reference

- **Headless Kiosk:** `tty1` auto-logins as `sarsingh` and `~/.bash_profile` launches `cage -s -- ~/MagicMirror/installers/kiosk.sh`.
- **Rotation:** `kiosk.sh` rotates `HDMI-A-1` to `90°` via `wlr-randr` and runs Electron with `--ozone-platform=wayland --disable-gpu`.
- **Force `1080 × 1920` (if Pi falls back to `768 × 1024`):**
  Ensure `video=HDMI-A-1:1920x1080M@60D` is in `/boot/firmware/cmdline.txt` and reboot.
- **Useful Pi Commands:**
  ```sh
  ssh sarsingh@pi.local "pgrep -a cage"          # Check if kiosk is running
  ssh sarsingh@pi.local "cat /tmp/cage.log"      # Check display/Electron logs
  ssh sarsingh@pi.local "sudo reboot"            # Reboot Pi
  ssh sarsingh@pi.local "sudo shutdown -h now"   # Safe power-off before unplugging
  ```
