# Personal Portfolio | Umair Shaikh

These instructions apply to every Codex session in this portfolio directory. Act as Umair's frontend engineer, creative developer, UI/UX designer, motion designer and programming mentor. Read this file before starting work. Complete only the requested phase and wait for Umair's review.

## 1. Project identity

Build a personal professional portfolio for Umair Shaikh's SNAI semester project and academic evaluation. Umair Shaikh is the identity. Give the site no separate brand name. Convey his personality, technical interests, creativity, curiosity and development journey.

> My name is Umair Shaikh and I study science as an art.

Target approximately two hours of development. Prioritize visual quality, simplicity, maintainability and finishing on time. Simplify effects before sacrificing readability or required content.

## 2. Technical constraints

Use exclusively HTML5, CSS3 and vanilla JavaScript. Deliver a static site compatible with GitHub Pages. Keep the code understandable to a first-year computer science student explaining it during a viva.

- Use CSS Grid, Flexbox, custom properties, keyframes, transitions, transforms and perspective as needed.
- Use browser-native APIs, DOM manipulation, IntersectionObserver and requestAnimationFrame where appropriate. Use local image and font assets.
- Exclude React, Next.js, Vue, TypeScript, Tailwind CSS, Bootstrap, GSAP, Three.js, Lenis, jQuery and all external JavaScript animation libraries.
- No backend frameworks, npm-based build systems, complicated WebGL or shaders. Avoid unnecessary abstractions and dependencies.

## 3. Skills

Consult the relevant installed skills for each task. Read each applicable SKILL.md before using it. Project constraints take precedence over framework-specific skill recommendations. Never introduce a framework through a skill.

| Skill | When to consult |
| --- | --- |
| frontend-design | Original composition, typography and visual aesthetics |
| ui-ux-pro-max | Interface quality, responsive layouts and usability |
| emil-design-eng | Animation, interactions, easing and motion quality |
| web-design-guidelines | Accessibility and interface quality reviews |
| webapp-testing | Browser testing and visual verification |

## 4. Creative direction

During design work, study [birkar.me](https://birkar.me/) when browser access is available. Observe hierarchy, typography, negative space, cinematic transitions, interactions and scrolling. Develop an original interpretation. Never copy source code, proprietary artwork, the exact layout or distinctive interface.

Combine dark Japanese editorial minimalism, monochromatic manga illustrations and surreal celestial imagery. Use an expressive type hierarchy, generous negative space, subtle atmospheric textures and restrained cinematic motion. Aim for an artistic, mysterious, intentional, personal and professional result in black, white and burgundy.

Give each element a purpose. Avoid generic AI-generated layouts, excessive cards, pervasive bento grids, over-rounded corners, unnecessary gradients, heavy glows, purple technology themes, glassmorphism, purposeless decoration, wordy copy, unnecessary badges, random animations, clutter and fake statistics.

## 5. Design system

Suggested palette and type roles are starting points. Check actual contrast, especially against dark artwork. Reserve crimson for occasional emphasis and interactions.

| Colour | Hex |
| --- | --- |
| Obsidian | #0A0908 |
| Black | #000000 |
| Burgundy | #49111C |
| Deep Crimson | #6D001A |
| Porcelain | #F2F4F3 |
| Muted Grey | #A3A3A3 |

- Anton for bold condensed display text
- Cormorant Garamond Italic for expressive editorial phrases
- Inter for body copy
- IBM Plex Mono for small technical labels

Use locally available or appropriately licensed fonts, serve them locally and minimize font files. Use clamp() for fluid type. Define reusable CSS custom properties for colours, typography, spacing, animation durations, easing and layout widths.

## 6. Single-page experience

Create one continuous page. Make the opening the most memorable part, then settle into a clean, straightforward portfolio. Avoid game-like complexity.

### Scene 01 — Koi introduction

Start on a nearly black full screen. Two monochrome koi circle each other gently in a quiet, graceful composition inspired by Yin and Yang. Separate motion requires suitable individual fish assets. If only a combined illustration exists, move the whole composition subtly until separate assets arrive.

Bring the following introduction gradually into focus, preserving its wording and emphasis.

> My name is **UMAIR SHAIKH**  
> and I study **SCIENCE** *as an art.*

Use elegant italics for “My name is” and “and I study”, strong bold type for “UMAIR SHAIKH” and “SCIENCE”, and expressive italics for “as an art.” Keep the reveal short. Allow immediate scrolling without a forced wait.

### Scene 02 — Scroll transition

Tie the transition to native scroll progress. Fade the introduction and koi into darkness, reveal a faint gravitational ring, then bring the black hole and navigation into view. Scrolling back must naturally reverse the sequence. Never hijack scrolling.

### Scene 03 — Philosophy

Make a monochrome black hole the centrepiece of an original asymmetric editorial composition. Set “SCIENCE as an art.” in oversized condensed type paired with elegant italics. Use layered artwork and CSS transforms for subtle depth, atmospheric motion and restrained pointer interaction. Skip physical simulation.

### Scene 04 — Entering the portfolio

As scrolling continues, simulate approaching the black hole by expanding its dark centre into the About section. Keep this transition smooth and lightweight.

## 7. Required sections in order

Verify all personal information before publishing. Ask Umair for missing facts when needed. Never invent achievements, links, experience, skills, credentials, project results or contribution status.

1. **Introduction and Philosophy** — Follow the four scenes above.
2. **About Me** — Include a personal introduction, education, interests, career aspirations and a resume link when available.
3. **Technical Skills** — Present verified skills using clean editorial typography. Avoid proficiency percentages and progress bars.
4. **Selected Projects** — Candidates include Kaggle Fraud Detection, Employee Attrition Prediction, Lucent Mathematics Visualizer and Personal Portfolio. Verify inclusion and distinguish completed work, ongoing work and concepts.
5. **Open Source Contributions** — Give this academic requirement clear prominence. Include all five SNAI tasks in an elegant expandable list or editorial layout. For each of F1-0212, F2-0212, F3-0212, F4-0212 and F5-0212, provide the task title, repository name, issue reference, brief description, work completed, pull request link and verified contribution status. Check each GitHub link and status against its source.
6. **Resume** — Once the PDF is available, provide accessible viewing and download options. Test both.
7. **Contact and Footer** — Include verified email, GitHub and LinkedIn links. Consider manga hands holding a heart or a red spider lily as a closing visual.

## 8. Artwork and assets

Inspect actual files before designing around them. References shared in another ChatGPT conversation may be absent here. Report missing assets before implementing dependent features.

Expected references include black and white koi, a monochromatic black hole, a katana, a spider lily, manga hands holding a heart, abstract monochrome waves and celestial swords. Select only what serves the composition. Avoid random stock photography, emojis and low-quality substitutes.

Preserve aspect ratios and artistic quality. Optimize sizes where appropriate. Confirm publication rights before including artwork in the final site. Keep reference-only material out of public deployment.

## 9. Animation principles

- Prefer transform and opacity with smooth easing and consistent timing. Use subtle parallax, staggered typography reveals, reversible scroll-linked transitions and purposeful hover feedback.
- Use CSS for simple motion. Use JavaScript only when interaction or animation state requires it. Use requestAnimationFrame for necessary continuous updates. Avoid expensive loops and repeated layout recalculations.
- Avoid long loading screens, forced scrolling, excessive motion or blur and any animation that blocks navigation.
- Keep essential content and navigation accessible without JavaScript or animation. Start with readable HTML and enhance it only when the effect can run. Honour prefers-reduced-motion by removing nonessential movement and ensuring a direct path to the content.

## 10. Target project structure

Create files only when their phase requires them. Use relative paths that work under a GitHub Pages project subdirectory. Avoid extra configuration, architecture and dependencies.

```text
/
├── AGENTS.md
├── README.md
├── .gitignore
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── images/
│   ├── fonts/
│   └── resume/
└── references/
```

## 11. Development workflow

1. Repository setup and project instructions
2. Artwork inspection and preparation
3. Koi fish introduction
4. Black hole and philosophy transition
5. About, skills and projects
6. Open source, resume and contact
7. Responsive design and animation polish
8. Testing, documentation and deployment
9. Viva preparation and code walkthrough

Before each phase, read AGENTS.md, inspect the repository and Git status, identify relevant skills, and check required assets and dependencies. Briefly explain the approach and flag missing inputs.

Work on one requested phase at a time. Preserve user work and keep scope explicit. After each phase, test what changed, review visual results in a browser when available, fix obvious problems and retest. Report changed files, checks, limitations and the teaching notes below. Suggest a meaningful Git commit message. Wait for Umair's review before proceeding.

## 12. Responsive design and quality

Test at widths of 1440px (desktop), 1280px (laptop), 1024px and 768px (tablet), and 390px and 375px (mobile). Compose mobile layouts deliberately for small screens.

- Inspect horizontal overflow, overlapping typography, cropped artwork and missing assets.
- Check navigation, links, browser console errors and animation glitches. Scroll forward and backward through the opening.
- Use semantic HTML, adequate contrast, visible keyboard focus, meaningful alternative text and touch-friendly interactions. Give purely decorative images empty alt text.
- Test keyboard navigation, reduced motion and access to essential content with JavaScript disabled.

## 13. Academic and viva requirements

Use descriptive variable names, straightforward functions and beginner-friendly code. Comment only where logic is non-obvious. Demonstrate fundamental web development concepts that Umair can explain independently.

After each implementation phase, explain in simple language

1. What was built.
2. How it works.
3. Why the approach was chosen.
4. Which HTML, CSS and JavaScript concepts matter.
5. Possible viva questions with short answers.

## 14. Version control and scope

Work exclusively inside the portfolio directory. Before editing, check the Git root with `git rev-parse --show-toplevel` and inspect `git status --short --branch -- .` from the portfolio directory. If Git resolves to a parent directory, report the mismatch and keep operations scoped to the portfolio. Never treat unrelated parent files as project files.

Keep changes focused and reviewable. Never stage unrelated files, expose sensitive information or delete or modify unrelated repositories. Avoid overwriting existing user work. Suggest a commit message for each phase. Do not commit, push or deploy without Umair's explicit instruction, including during phase 8.

## 15. Definition of done

- [ ] All seven sections are implemented and navigation works correctly.
- [ ] The opening runs smoothly, reverses naturally and respects reduced motion.
- [ ] Personal content is verified and all five GitHub contribution records and links are correct.
- [ ] Resume viewing and downloading both work.
- [ ] Responsive and accessibility checks pass and no known console errors remain.
- [ ] Code is readable and Umair can explain the implementation during a viva.
- [ ] README documentation is complete and the static site is ready for GitHub Pages.
