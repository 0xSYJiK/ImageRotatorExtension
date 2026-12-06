# Image Rotator

A lightweight Chrome/Chromium Manifest V3 extension to quickly rotate web images without leaving the page.

## Features

- **Context Menu Actions**:
  - Right-click any image: **Rotate Image 90° CW**, **Rotate Image 90° CCW**, **Rotate Image 180°**, or **Reset Image Rotation**.
  - Right-click anywhere on a page: **Rotate All Images 90° CW**, **Rotate All Images 90° CCW**, or **Reset All Images**.
- **Keyboard Shortcuts** (while hovering over an image):
  - `Shift + R` — Rotate 90° clockwise
  - `Shift + L` — Rotate 90° counter-clockwise
  - `Shift + X` — Reset image rotation
- **Toolbar Popup**:
  - View image count and rotated count on the active tab.
  - One-click **Rotate All 90° CW**, **Rotate All 90° CCW**, and **Reset All Images**.
  - Toggle **Auto-fit scale on 90° / 270°** (prevents rotated landscape/portrait images from overlapping surrounding layout).
- **Non-destructive & Frame-aware**:
  - Preserves existing CSS `transform` and `transition` properties and restores them cleanly on reset.
  - Works inside `<iframe>`s and on already-open tabs via on-demand script injection.
  - Ignores keyboard shortcuts when typing inside inputs, textareas, or `contenteditable` elements.

## Installation (Load Unpacked)

1. Clone or download this repository.
2. Open `chrome://extensions/` (or `edge://extensions/`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `ImageRotatorExtension` folder.

## License

MIT — see [LICENSE](LICENSE).
