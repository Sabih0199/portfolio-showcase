# Sabih Ali — Portfolio

My personal developer portfolio. A fast, single-page static site with no build step or framework — just hand-written HTML, CSS and vanilla JavaScript.

🔗 **Live:** [hiresabih.vercel.app](https://hiresabih.vercel.app/)

![Portfolio preview](assets/img/og-image.png)

## About

I'm a frontend developer with 7+ years of experience building web apps, admin dashboards and eCommerce platforms with React, Next.js, Vue, React Native, TypeScript and Tailwind CSS. This site showcases my work, experience and recommendations.

## Features

- **Single-page, no framework** — zero dependencies, loads fast
- **Responsive** — works from mobile to large desktop
- **Project gallery** — company filters and a keyboard-accessible lightbox with full-page screenshots
- **Dark theme** with a custom type system (Geist, Instrument Serif, Geist Mono)
- **Accessible** — skip link, semantic landmarks, focus styles, `prefers-reduced-motion` support
- **SEO** — Open Graph/Twitter cards, JSON-LD `Person` structured data, `sitemap.xml` and `robots.txt`
- **Hardened** — Content-Security-Policy and other security headers via `vercel.json`

## Tech stack

- HTML5
- CSS3 (custom properties, grid, no preprocessor)
- Vanilla JavaScript (IntersectionObserver, CDP-free — no libraries)
- Deployed on [Vercel](https://vercel.com/)

## Project structure

```
.
├── index.html            # The whole page
├── assets/
│   ├── css/site.css      # All styles
│   ├── js/site.js        # Nav, scroll reveal, filters, lightbox, copy-email
│   └── img/              # Favicons, OG image, project screenshots
├── favicon.ico
├── site.webmanifest      # PWA manifest (icons, theme color)
├── robots.txt
├── sitemap.xml
└── vercel.json           # Security headers, clean URLs, redirects
```

## Running locally

No build step. Serve the folder with any static server, for example:

```bash
# Python
python -m http.server 8000

# or Node
npx serve .
```

Then open `http://localhost:8000`.

> Opening `index.html` directly via `file://` works too, but a local server better matches production (and avoids path quirks).

## Deployment

The repo is deployed on Vercel straight from the root — every push to `main` triggers a deploy. Response headers (CSP, `X-Frame-Options`, `Referrer-Policy`, etc.) are defined in [`vercel.json`](vercel.json).

> **Note:** `netlify.toml` is kept for reference in case the site is ever moved to Netlify; it is ignored on Vercel.

## Contact

- **Portfolio:** [hiresabih.vercel.app](https://hiresabih.vercel.app/)
- **LinkedIn:** [linkedin.com/in/sabih-ali](https://www.linkedin.com/in/sabih-ali/)
- **Email:** sabihali1k99@gmail.com

---

<sub>Project screenshots are shown for portfolio purposes and remain the property of their respective owners.</sub>
