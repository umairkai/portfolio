# Umair Shaikh — Personal Portfolio
https://umair-shaikh-portfolio.vercel.app/

A personal portfolio for Umair Shaikh's SNAI semester project and professional evaluation, built exclusively with **HTML5**, **CSS3**, and **vanilla JavaScript** for static hosting on GitHub Pages.

> My name is Umair Shaikh and I study science as an art.

## Features
- **Scene 01 — Koi Introduction:** Mesh-deformed monochrome koi swimming over interactive water ripples and wakes, with a staggered typographic reveal and Pause / Resume Motion toggle.
- **Scenes 02–04 — Black Hole & About Me:** Reversible scroll-driven transition from the opening through the photon-ring black hole into the celestial katana and About Me section.
- **Technical Skills:** Interactive two-cluster celestial constellation (`Development` and `Developer fundamentals`) with monochrome icons, pointer parallax, and a separate `Tools I Use` band (`Git`, `GitHub`, `VS Code`).
- **Selected Projects:** Alternating editorial gallery (`Shelf Sync`, `Cosmos`, `Kaggle Fraud Detection`, `Employee Attrition Prediction`, `Lucent — Mathematics Visualizer`) backed by a continuous sticky canvas with smoothly morphing orbital formations and floating browser-style frames.
- **Hackathon Participation:** Exhibition-framed certificates (`Hacktoberfest Hack Day Bengaluru × Devforge`, `Build Bengaluru Hackathon 2.0`) with an accessible `<dialog>` lightbox viewer.
- **Closing Scene & Footer:** Quiet starfield, verified résumé and contact slots (hidden until populated), and a `Back to Top` control.
- **Accessibility & Performance:** Semantic landmarks, skip link, keyboard-accessible navigation with active-section state, `prefers-reduced-motion` fallbacks, lazy-loaded below-the-fold artwork, and viewport-paused canvas loops.

## Project Structure
```text
/
├── index.html
├── style.css
├── script.js
├── water.js
├── koi.js
├── mesh.js
├── blackhole.js
├── katana.js
├── skills.js
├── projects.js
├── hackathons.js
├── connect.js
├── .nojekyll
├── .gitignore
├── AGENTS.md
├── README.md
└── assets/
    ├── fonts/
    ├── images/
    └── resume/
```

## Local Preview
Run a static server from the repository root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## GitHub Pages Deployment
All paths are relative and `.nojekyll` is included at the root. Once verified résumé and contact links are added, push to GitHub and enable **Settings → Pages → Deploy from a branch** (`main` / root).
