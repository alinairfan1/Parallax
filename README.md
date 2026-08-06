# Parallax

**Put your text *behind* the photo.**

Cut a subject out of any photo with AI, then stack text, shapes, logos, or duplicated ("clone") elements behind it — like a hand-cut print mask, done in seconds, entirely in your browser. No signup, no watermark, no server-side storage of your images.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#contributing)

<p align="center">
  <img src="public/images/DRIFT.webp" width="49%" alt="Example: text placed behind a drifting car" />
  <img src="public/images/fin-2.webp" width="49%" alt="Example: text placed behind a dolphin" />
</p>

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## Features

- 🖋️ **Text behind subject** — full control over font, size, color, gradient, shadow, outline, background, rotation, and opacity
- 🔺 **Shapes & logos** — add and position vector shapes or your own logo/image behind or around the subject
- 🪞 **Clone tool** — place draggable duplicates of the cut-out foreground
- ✂️ **AI background removal** — separates the subject from its background automatically
- 🎛️ **Image tuning** — brightness, contrast, saturation, fade, and blur, adjustable independently for foreground and background layers
- 🗂️ **Multi-image sessions** — upload and edit a queue of images in one sitting
- ↩️ **Undo/redo, zoom, and high-quality export** (PNG, JPG, WEBP)
- 🔒 **No accounts, no watermark** — upload to export in one uninterrupted session, nothing kept server-side

## Tech stack

| Layer                | Choice                                                                 |
| --------------------- | ----------------------------------------------------------------------- |
| UI framework          | [React 19](https://react.dev)                                          |
| Build tool             | [Vite](https://vitejs.dev)                                             |
| Styling                | [Tailwind CSS](https://tailwindcss.com)                                |
| Animation              | [Framer Motion](https://www.framer.com/motion/)                        |
| Routing                | [React Router](https://reactrouter.com)                                |
| File uploads           | [react-dropzone](https://react-dropzone.js.org)                        |
| Editing surface        | Hand-rolled HTML5 Canvas rendering — no canvas framework, for full control over layering text/shapes/logos behind the cut-out subject |
| Background removal API | [Flask](https://flask.palletsprojects.com) + [rembg](https://github.com/danielgatis/rembg) (`rembg_server.py`) |

## Getting started

### Prerequisites

- Node.js 18+
- Python 3.10+ (only needed to run background removal locally)

### 1. Clone and install

```bash
git clone https://github.com/alinairfan1/Parallax.git
cd Parallax
npm install
```

### 2. Run the frontend

```bash
npm run dev
```

The app runs at `http://localhost:5174` by default.

### 3. Run the background removal API (optional, but required for the "Remove Background" tool locally)

The frontend expects the API at `http://localhost:5001` in development.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python rembg_server.py
```

The first run downloads and caches the `rembg` segmentation model (~170MB) to `~/.rembg_cache`, so it only happens once.

## Available scripts

| Command               | Description                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server                                                             |
| `npm run dev:mobile`    | Start the dev server bound to `0.0.0.0` for testing on other devices on your network  |
| `npm run build`         | Production build to `dist/`                                                           |
| `npm run preview`       | Preview the production build locally                                                  |
| `npm run lint`          | Run ESLint                                                                             |

## Project structure

```
src/
  components/   Reusable UI: editor tool panels, canvas, gallery grid, footer, SEO
  pages/        Route-level pages (landing, editor, gallery, about, contact, legal)
  services/     Background removal client, session management
  config/       Environment/API configuration
public/
  images/       Sample gallery images shown on the landing/gallery pages
rembg_server.py  Flask API wrapping rembg for AI background removal
```

## Documentation

- [`PRODUCT.md`](PRODUCT.md) — product scope, users, and principles
- [`DESIGN.md`](DESIGN.md) — the visual design system ("Rubylith & Registration" — a pre-press paste-up studio aesthetic)

## Contributing

Contributions are welcome.

1. Fork the repo and create a branch off `main`: `git checkout -b feature/your-feature`
2. Make your changes, following the existing code style (see [`DESIGN.md`](DESIGN.md) for UI/visual conventions)
3. Run `npm run lint` before committing
4. Open a pull request describing what changed and why

For larger changes, please open an issue first to discuss the approach.

## License

Released under the [MIT License](LICENSE).
