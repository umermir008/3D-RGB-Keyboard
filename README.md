# 3D RGB Keyboard (Static SPA)

A single-page application that renders a full-viewport 3D RGB keyboard with basic controls. Built with HTML, CSS, and vanilla JavaScript using Three.js and GSAP from CDNs. No build tools required.

## Features

- **3D keyboard** with hover glow and RGB lighting
- **Auto-rotate**, **drag-to-rotate**, **zoom**, and **reset view**
- **Mobile fallback** to static images with an optional “View 3D” button
- **Accessibility helpers** and reduced-motion support
- **Zero-config deploy** to Vercel as a static site

## Project Structure

```
.
├── index.html             # Entry point
├── css/
│   └── style.css          # Custom styles
├── js/
│   ├── three-keyboard.js  # Three.js scene and interactions
│   └── main.js            # UI, controls, helpers
├── assets/
│   └── images/            # Optional: hero-fallback.jpg, mobile-fallback.jpg
└── README.md
```

## Local Run

Choose one option and then open the printed URL:

- Python 3 (port 8000):
  ```bash
  python -m http.server 8000
  ```
- Node (port 3000):
  ```bash
  npx serve -l 3000
  ```

If images are missing, the page still works; missing images are hidden with `onerror`.

## Deployment (Vercel via GitHub)

1. Push this folder as a GitHub repository (root contains `index.html`).
2. In Vercel, import the GitHub repo.
3. Framework preset: “Other”.
4. Output directory: root (`/`). No build command is required.
5. Deploy. Vercel will serve `index.html` as a static site.

## Customization

- Colors are defined in the Tailwind CDN `tailwind.config` block inside `index.html`.
- To use a GLB model later, load it in `js/three-keyboard.js` using `GLTFLoader` and `DRACOLoader` (already included via CDN).

## Troubleshooting

- Blank screen: check browser console for errors; ensure CDNs are reachable.
- WebGL unsupported: mobile fallback image displays instead.
- Performance: reduce pixel ratio or effects in `three-keyboard.js` and `main.js`.

## License

Provided under the MIT license.