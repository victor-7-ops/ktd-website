# KIDZ THESE DAYS — Band Website

The official website for **KIDZ THESE DAYS (KTD)**, an indie pop-rock band. A single-page, scroll-driven site covering the band's story, members, discography, shows, merch, achievements, and contact/social links — built with a "Late Night City Pop" visual theme (dark base, amber accent) and a hybrid video/3D hero section.

## Tech Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS 4** with CSS custom properties as design tokens
- **React Three Fiber** / **Three.js** (`@react-three/drei`, `@react-three/postprocessing`) for the 3D hero scene fallback
- **Framer Motion** for animation
- **Vercel Analytics**
- **Playwright** for smoke/functional tests
- **ESLint** for linting

## Project Structure

```
app/                    # Next.js App Router entry (layout, page, sitemap, robots, OG image)
components/
  layout/               # Navbar, Footer, custom cursor
  sections/             # Hero, About, Members, Music, Shows, Merch, Achievements, Media, Social, Contact, StoryMap
  three/                # R3F hero scene, particles, floating geometry (client-only)
  ui/                   # Reusable UI primitives (Reveal, TiltCard, AlbumCarousel, etc.)
  seo/                  # JSON-LD structured data
lib/
  data/                 # Plain TS arrays for content: members, discography, achievements, shows, merch
  site.ts               # Site-wide config/constants
public/video/           # Hero background video (H.264 required)
tests/                  # Playwright smoke + functional specs, plus test-planning docs
plans/                  # Implementation plans for ongoing/known improvements
```

The entire site is one scrolling page — `app/page.tsx` composes all sections in order; there is no routing beyond the root.

## Getting Started

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it.

### Other scripts

```bash
npm run build   # Production build
npm run start   # Serve the production build locally
npm run lint    # ESLint
npm test        # Playwright smoke suite (starts its own dev server)
```

If `npm test` reports Playwright isn't installed, run:
```bash
npm i -D @playwright/test && npx playwright install chromium
```

## Environment Variables

Copy `.env.example` to `.env.local` — none are required just to run the site locally:

```
NEXT_PUBLIC_FORMSPREE_ID=      # Contact form submission endpoint
NEXT_PUBLIC_MAILCHIMP_URL=     # Newsletter embed
NEXT_PUBLIC_BIG_CARTEL_SHOP=   # Reserved for a future merch shop integration; not yet wired up
```

## Deployment

Deployed on Vercel. Pushing to the default branch (`master`) auto-deploys via the GitHub integration; `vercel --prod` can also be used manually.

## Notes

- If you replace `public/video/hero.mp4`, it must be re-encoded to **H.264** (not H.265/HEVC, which Chrome/Firefox don't support in `<video>`):
  ```bash
  ffmpeg -i input.mp4 -c:v libx264 -crf 23 -movflags +faststart -vf scale=1280:720 -an public/video/hero.mp4
  ```
- See `CLAUDE.md` for detailed architecture notes (design tokens, 3D hero fallback logic, font roles) and `plans/README.md` for the status of in-progress improvement plans.
