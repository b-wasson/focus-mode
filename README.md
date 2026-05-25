# Focus Mode

A minimal Chrome extension that blocks distracting websites so you can stay on task.

## Features

- Block any list of websites by domain
- Toggle blocking on/off from the popup without losing your list
- Clean "Stay Focused" page shown instead of a browser error when a site is blocked
- Add or remove sites at any time

## Installation

1. Open `chrome://extensions` in Chrome
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked** and select this folder

## Usage

**First launch:** Click the extension icon and enter the sites you want to block (one per line), then click **Start Focusing**. Blocking turns on immediately.

**Toggle:** Flip the switch in the popup to pause or resume blocking at any time.

**Manage sites:** Use the input at the bottom of the popup to add new sites. Click ✕ next to any site to remove it.

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension config and permissions |
| `background.js` | Manages Chrome's declarativeNetRequest blocking rules |
| `popup.html/js` | Extension popup UI |
| `blocked.html/js` | Page shown when a blocked site is visited |
