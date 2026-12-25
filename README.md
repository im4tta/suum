<div align="center">

# ស៊ុម Suum

*ស៊ុម — Khmer for “frame”.*

**A device-mockup scene builder and video studio that runs entirely in your browser.**

![Frames](https://img.shields.io/badge/devices-54-orange?style=flat-square)
![Video](https://img.shields.io/badge/video-FHD%20%2F%204K-orange?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-orange?style=flat-square)
![Platform](https://img.shields.io/badge/platform-any%20browser-orange?style=flat-square)

</div>

---

Suum turns a screenshot into a polished product scene. Pick from 54 real devices, compose up to four of them, drop in screenshots or use animated live screens, then export a high-resolution image or a fully directed video — without uploading anything anywhere.

Plain HTML, CSS and JavaScript files. No build step, no dependencies, no server.

**Live demo:** <https://im4tta.github.io/suum/>

## Quick start

Open `index.html` in any modern browser.

For installable-app and share-target support, serve it over HTTP instead:

```bash
cd suum
python -m http.server 8000
# then open http://localhost:8000
```

Drop a screenshot onto the stage (or paste with `Ctrl/⌘ + V`), pick a device, and press **Export**.

## Features

### Scenes
- **54 real devices** — iPhone 18 Pro / iPhone Duo, Galaxy S26 Ultra / Z Fold8, Pixel 11 series, OnePlus 15, Xiaomi 16 Ultra, iPad Pro M5, MacBook Pro M6, iMac M6, Apple Watch Series 12 / Ultra 4, Galaxy Watch9, Pixel Watch 5, and more — each built from its published dimensions (height, width, thickness, corner radius) with real hardware details: Dynamic Island, punch holes, fold hinges, watch crowns, side buttons and each model's actual rear camera layout.
- **Real colourways** — each model offers only its own official finishes (e.g. iPhone 18 Pro in Silver, Glacier Blue, Burgundy, Deep Black; Pixel 11 Pro in Obsidian, Fog, Canyon, Olive). Switching models keeps the closest real colour.
- **Capture from URL** — paste a website address and Suum renders the page at the selected device's real screen size (via microlink.io) and places it on that device. Direct image links are placed as-is.
- **Live site in the device** — press **Live** to load a URL (including `localhost` dev servers) interactively inside the selected device at its real viewport. Click, scroll and type right in the mockup; drag the bezel to move it. Esc exits.
- **Zoom the preview** — scroll to zoom toward the cursor, drag empty space to pan, double-click or press `0` to reset.
- **Custom colours** — beyond each model's official finishes, a colour picker paints any device any colour (applies to 2D and 3D; "Apply finish to all" copies it).
- **Export size presets** — one tap to App Store (iPhone 6.9″/6.5″, iPad 13″), Google Play, Product Hunt, X, Instagram, LinkedIn, Open Graph and YouTube sizes, rendered at the exact pixel dimensions. Check each store's current requirements before submitting.
- **3D scene presets** — Hero, Side by side, Stack, Front & back, Flat lay and Isometric arrangements for every device in one tap.
- **Freeze live site** — turn the interactive page in a device into a screenshot. Public sites use the screenshot service; `localhost` and anything else is grabbed from your own tab via screen capture (the browser asks for permission).
- **Works offline and installs** — a service worker caches the app so it opens without internet. Installed on a phone, Suum appears in the share sheet: share an image or a link straight into it.
- **ខ្មែរ / English** — switch the interface language from the header. Product names and the text drawn inside scenes stay in English.
- **Emoji stickers with sound** — a new Emoji tab with 30 animated icons (reactions, celebration, fun) from [Jiggicons](https://jiggicons.com). Hover one to see its motion and hear its sound, click to add it to the scene, then drag, resize, recolour and switch between outline, solid, duotone and glass. Tapping a sticker replays it. They are drawn into exported images, and play their motion **and sound** in recorded videos. Only Jiggicons' free set is used, loaded at run time from the official `jiggicons` npm package (pinned to 0.1.1) rather than copied into this repository; the icons, motions and sounds remain under the [Jiggicons terms](https://jiggicons.com/terms).
- **Store screenshots** — add a headline (and subtitle) to the scene and export every size you pick (App Store, Google Play, Product Hunt, X, Instagram, LinkedIn, Open Graph, YouTube) in one ZIP. Tall sizes put the headline above or below the device; wide sizes put it beside the device. Check each store's current requirements before uploading.
- **Autosave** — your scene, screenshots and stickers are restored when you reopen the app (stored in this browser only; backdrop media is not kept). "New scene" starts blank.
- **Screenshot tools** — crop each edge of a screenshot, add a generic light or dark status bar (time, signal, wifi, battery) and tune the screen's corner radius.
- **Touch stickers** — pinch to resize and twist to rotate a sticker; sticker sounds also play during the video preview, at the same moments they are recorded.
- **Lighter on battery** — nothing re-renders when every device shows a screenshot, the tab is hidden, or you prefer reduced motion; phones preview at a lower frame rate.
- **Fast phone controls** — undo, redo, reset, focus, theme, language and a compact Export icon all sit on the phone's top bar. **Reset** (trash icon) clears the whole scene after a second tap, and Undo brings it all back, including screenshots.
- **Glow-rail bottom nav (phones)** — two scrolling icon rails around a raised **+** that adds screenshots. The active tool lifts into an orange bubble with its name and slides into view; Export sits right next to the +. Works in dark, light and Khmer.
- **Pop-ups instead of a status line** — feedback ("Added Heart", "Scene reset", errors) appears as a pop-up that stays longer for longer messages. The bottom status line is gone, so on phones the nav sits at the very bottom edge and the preview gets 30 px back.
- **Real animated GIFs** — the Video tab exports the scene as a looping GIF (480 or 720 px), rendered frame by frame so motion, stickers, particles and Lottie screens line up exactly. Encoded in your browser with [gifenc](https://github.com/mattdesl/gifenc) (MIT).
- **Lottie screens** — drop any Lottie `.json` onto a device as its animated screen; it plays in the preview, video and GIF. Powered by [lottie-web](https://github.com/airbnb/lottie-web) (MIT). Try the built-in sample to see it.
- **Particles** — confetti, sparkle, snow or bubbles over the scene. Every particle is a pure function of time, so they scrub, loop and export identically.
- **More easing** — smooth, linear, back, elastic, bounce and expo curves for camera motion.
- **MP4 export** — renders every frame itself (smooth on any device) and encodes with the browser's own H.264 encoder through WebCodecs, muxed with [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT). The soundtrack and sticker sounds are mixed into AAC audio where the browser can encode it (Opus otherwise).
- **Project files** — save everything in a scene (screenshots, stickers, Lottie, settings) into one `.suum` file and open it later or on another device; dropping one on the preview opens it.
- **Store sets** — turn your screenshots into slides, each with its own headline, and export a folder per store size in one ZIP.
- **Screen recordings on the device** — add a phone or desktop recording (MP4, MOV or WebM) or drop it on the preview, and it plays inside the selected device. In the Video Studio, MP4 and GIF it follows the timeline frame by frame, so the recording and the motion line up exactly. Saved in autosave and project files.
- **Callouts you can edit** — text labels, arrows, numbered badges (1, 2, 3…), highlight boxes, a spotlight that dims everything else, and a real blur for hiding private details. Drag on the scene to draw one; tap to select, drag to move, drag its dots to reshape, and edit its text, size and colour in the panel. Undo works for every change.
- **Store sets in several languages** — add languages (Khmer, French, Japanese, Arabic and more) and type each one's headline, subtitle and slide headlines. Empty fields use the base language. Arabic and Hebrew are drawn right to left. The ZIP gets a folder per language, then per size. "Edit all headlines at once" gives one line per headline, for pasting a translator's work.
- **Template gallery** — 16 templates for store listings, social posts and video, each shown as a live preview with your own screenshots. Store and social templates set the exact export size. Your screens move onto the template's devices.
- **Storyboard** — build one video from several shots. Each shot keeps its own devices, screens, colours, callouts, stickers, motion and length; join them with a cut, fade, slide, zoom or wipe. Play it on the stage, then export it as MP4 or GIF.
- **Accessible** — the stage works from the keyboard (see below), the preview describes the scene to screen readers, every control has a name, text meets WCAG AA contrast in both themes, and dialogs take and return focus.
- **First-run guide** — three short steps the first time you visit, with a sample scene. "Show the guide again" replays it.
- **Phone safe areas** — the top bar and bottom nav stay clear of the notch and the home-indicator bar.
- **Landscape, per device, automatically** — drop a wide screenshot or recording on a phone or tablet and that device turns sideways with the screen the right way up; a tall one turns it back. A lone device on a portrait canvas takes a landscape canvas with it. The pop-up offers *Keep portrait* if you didn't want that, and a device you turned yourself is never turned back behind your back. Turn one device with `R` or the title-bar button, every device with `L`, or switch *Auto-rotate for wide screens* off in Style. Cameras, notches and buttons stay in their real places.
- **Works sideways on phones** — hold the phone in landscape and the editor rearranges itself: the preview on the left, the open panel on the right, and the tabs in a rail down the edge with the + at the bottom under your thumb. Turning the phone re-fits the preview.
- **Quick actions on the stage** — the preview's title bar names the selected device (tap it to change device) and has one-tap buttons to put a new screenshot on that device, turn it, duplicate it or remove it.
- **Recognises screenshots** — a screenshot sized for another device (an iPhone SE, an iPad, a desktop page) gets a one-tap *Use iPhone SE* / *Use MacBook Pro 14″* in its pop-up.
- **Recent devices** — the last four devices you picked sit at the top of the device list.
- **Pop-ups with actions** — messages can carry a button (for example *Keep portrait*), so you can undo an automatic choice without hunting for it.
- **3D View** — rotate any device to any yaw, pitch and roll with sliders, presets or direct drag (Shift to roll, Alt to move). The screen art stays flat and undistorted by default; perspective is optional. Rotate past 90° to see a spec-based back — iPhone square camera island, Samsung vertical lens stack, Pixel camera bar, Xiaomi circular island, watch sensors and laptop lids — drawn from real hardware layouts, with no fake frame around the device.
- **1–4 device compositions** with direct manipulation: tap to select, drag to move, pinch to scale, twist to rotate.
- **Layers panel** — visibility, reorder, and bring forward / backward / to front / to back, plus duplicate and delete.
- **Direct screenshots** — add many at once, assign one per device, or place them by tapping a thumbnail then a device.
- **Live screens** — animated Clock (real time), Aurora, Music, Weather, Charts, or Blank. Pausable.

### Smart tools
- **Auto-style** — samples a screenshot's colours to set the backdrop and nearest device finish.
- **Auto-compose** — reads the screenshot's aspect ratio and picks the right device and canvas ratio.
- **Cut out** and **Upscale 2×** — local image processing, no uploads.
- **Caption suggestions**, the **template gallery**, **saved scenes** with thumbnails, shareable URL links, and ZIP export.
- **Brand kit** — saved brand font (including Khmer), logo text and colours.

### Canvas
- Image or video backdrops with blur, perspective tilt and reflection.
- Custom transparent bezel uploads.
- Per-device screen zoom and pan (crop).
- Editable callouts: text labels, arrows, numbered badges, highlight, spotlight and blur.

### Video Studio
- **FHD (1920×1080)** and **4K (3840×2160)**, landscape or portrait, 3/5/10 s, 30/60 fps.
- **Keyframe timeline** with editable X / Y / scale / rotation and smooth interpolation.
- Camera motion presets (zoom, pan, orbit, pulse) with easing and intensity.
- Staggered entrances, background parallax and seamless loops.
- Animated text (Fade / Rise / Typewriter), SRT subtitles and watermarks.
- Soundtrack import, microphone voiceover, volume control, and audio muxing.
- Social presets (Reels, TikTok, YouTube, Feed, X, Story) and a sequential render queue.
- GIF-style looping WebM and WebP sprite-sheet export.
- Live preview with a scrubber before you record.

### Export
- PNG / JPG / WebP at 1×, 2× or 3×.
- Copy image to clipboard, with robust fallbacks.
- Themed slim scrollbars, light/dark/system themes, focus mode, and a mobile bottom-tab layout.
- Both side panels use clean tabs — left: **Devices, Layers, Screens**; right: **Style, Smart, Canvas, 3D, Export, Video** — so each group's controls stay uncluttered. Overflowing tabs show a subtle arrow instead of a scrollbar.
- Multi-device compositions are auto-spaced so devices don't overlap.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `R` | Turn the selected device between portrait and landscape |
| `L` | Turn every device to landscape (again: back to portrait) |
| `D` | Toggle dark chrome on live screens |
| `1`–`4` | Set 1–4 device composition |
| `F` | Focus / preview mode |
| `⌘/Ctrl + K` | Command palette |
| `⌘/Ctrl + Z` / `⇧⌘/Ctrl + Z` | Undo / redo |
| `⌘/Ctrl + V` | Paste screenshot from clipboard |
| Arrow keys | Nudge selected device |
| `Tab` to the stage, then arrows | Move the selected device, callout or sticker (`Shift` moves further) |
| `+` / `-` on the stage | Resize the selection |
| `[` / `]` on the stage | Rotate the selection |
| `N` / `Shift + N` on the stage | Select the next / previous device |
| `Delete` | Remove the selected callout or sticker |
| `Esc` | Clear the selection or the active callout tool |

## Privacy

Everything runs locally in the browser. Screenshots, audio and scenes never leave your machine. Saved scenes and brand settings live in `localStorage`; share links encode the scene into the URL fragment. There are no analytics or network calls except loading the Google Fonts stylesheet.

## Project structure

```
suum/
├── index.html         # the page: markup only, then the scripts below in order
├── css/app.css        # all styles
├── js/                # plain scripts sharing one global scope (no build, no modules)
│   ├── data.js        # devices and finishes
│   ├── state.js       # scene state, presets, export sizes
│   ├── engine.js      # drawing: frames, screens, 3D (WebGL), the scene
│   ├── render.js      # render loop, pop-ups, undo / redo
│   ├── ui.js          # panels, sync(), image export, theme, shortcuts
│   ├── canvas.js      # backdrops, cropping, callouts, stage pointer input
│   ├── smart.js       # smart tools, templates, saved scenes, layers
│   ├── video.js       # recording, keyframes, captions, Video Studio
│   ├── stickers.js    # emoji stickers with sound
│   ├── motion.js      # easing, particles, Lottie, screen recordings, GIF / MP4
│   ├── storyboard.js  # multi-shot video
│   ├── project.js     # first-run guide, autosave, .suum files
│   ├── store.js       # store screenshots, sets and languages
│   ├── a11y.js        # keyboard stage, scene description, dialog focus
│   ├── i18n.js        # English / Khmer
│   └── boot.js        # start-up
├── sw.js              # offline cache (lists every file above) and share target
├── tests/             # browser tests
├── docs/              # Khmer review sheet, phone checklist
├── README.md
└── LICENSE            # MIT
```

## License

[MIT](LICENSE) © 2026 im4tta (Meta TMeta). See `LICENSE` for details.

## Development

There is no build step: `index.html` loads `css/app.css` and the scripts in `js/` in order, and they share one global scope. When you add a script, add it to `index.html` and to `CODE` in `sw.js` (a test checks both). The tests drive the app in a real Chromium:

```bash
npm install
npx playwright install chromium
npm test                  # everything
node tests/run.js GIF     # only tests whose name contains "GIF"
```

The tests serve the pinned CDN packages (`gifenc`, `lottie-web`, `jiggicons`, `mp4-muxer`) from `node_modules`, so they do not need a network. They run on every push and pull request (`.github/workflows/test.yml`). `ffprobe` (from ffmpeg) is used to check the MP4 when it is installed.

Other files in `docs/`: a Khmer wording review sheet (`khmer-review.md`, regenerate with `node docs/make-khmer-table.js`) and a check-on-your-phone list (`phone-checklist.md`).
