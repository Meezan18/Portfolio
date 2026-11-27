# meezan.dev

My personal portfolio. Plain HTML, CSS and JavaScript, no framework.

The idea: the site is a "signed edition". My signature writes itself in the hero as you scroll,
each section is a chapter joined by one ink line, and at the end you can countersign it.

## Running it

```bash
npm install
npm run dev
```

or open the folder with VS Code's Live Server. There is no build step.

## Layout

```
index.html          markup
css/                styles, one file per section (loaded in order)
js/                 scripts, one file per feature
assets/images/      portrait + project screenshots
assets/brand/       seal logo
assets/docs/        résumé PDF
resume/resume.html  résumé source (print to PDF, A4)
```

## Built with

- [GSAP](https://gsap.com) + ScrollTrigger for the scroll animations
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling
- Canvas 2D for the hero shadow, x-ray effect, project widgets and the cursor
- Fonts: Anton, Bebas Neue, Instrument Serif, Manrope, JetBrains Mono, Mrs Saint Delafield

## Projects featured

- **Parallax** – AI race-strategy engine for Formula 1
- **MissionGuard** – explainable satellite collision avoidance (IEEE CEEE 2026)
- **Delivah** – grocery delivery platform with four role-based apps

---

© 2026 Mohammed Meezan. Code is here to read and learn from; please don't redeploy it as your own portfolio.
