# Mohammed Meezan · Portfolio

A single-page portfolio, built by hand in HTML, CSS and JavaScript.
Concept: a signed edition. The hero signs it, the footer lets visitors countersign it.

## Run it locally

Open a terminal in this folder and start any static server, for example:

```
npx serve .
```
or
```
python -m http.server 8000
```

Then open http://localhost:8000. (Opening index.html directly also works, but a server is closer to how it runs online.)

## Structure

| Path | What it is |
|---|---|
| `index.html` | The whole site: markup, styles and scripts |
| `*.webp`, `*.png` | Portrait, project screenshots and lens shape |
| `Mohammed-Meezan-Resume.pdf`, `resume.webp` | The résumé download and its preview |
| `favicon.svg` | Seal icon used in the browser tab |
| `brand/` | Signature seal logo files (SVG and PNG) |
| `resume-source/resume.html` | Source of the résumé PDF (print to PDF, A4) |

## Libraries (loaded from CDNs)

- GSAP 3.12.5 + ScrollTrigger (cdnjs)
- Lenis 1.1.13 (jsDelivr)
- Google Fonts: Anton, Bebas Neue, Instrument Serif, Manrope, JetBrains Mono, Mrs Saint Delafield

## Deploy

It is a static site: drag this folder into Netlify, or import the repo into Vercel or GitHub Pages. No build step.

© 2026 Mohammed Meezan
