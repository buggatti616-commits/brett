# RHP Properties — Immersive 3D Marketing Site (PRD)

## Original Problem Statement
Build a 3D interactive, immersive website for RHP (Farmington Hills, MI) — professional color grid, cursor overlay, "$20,000 website" quality. RHP = America's largest private owner/operator of manufactured home communities.

## Architecture
- **Frontend:** React 19 + CRA (craco), Tailwind, framer-motion, lenis (smooth scroll), react-three-fiber/drei/three (3D), react-fast-marquee, sonner (toasts), lucide-react.
- **Backend:** FastAPI + MongoDB (motor). Routes prefixed `/api`.
- **Design:** Dark futuristic monochrome + light-blue accent (`--glow: 213 94% 68%`). Fonts: Outfit (display), Manrope (body).

## Implemented (2026-07-21)
- Persistent fixed 3D backdrop (metallic floating shapes + particle field) reacting to cursor, visible through all sections.
- Custom cursor: white difference dot + 7-dot light-blue glow trail (fading comet tail).
- Hero with masked kinetic line reveal; lenis momentum scroll; framer-motion scroll reveals.
- Sections: Hero, Manifesto (numbered chapters), Stats (real: 375 communities, 80,582 home sites, 31 states, Since 1988), editorial marquee, Communities showcase, Testimonials (RHP's own published quotes), Contact.
- Light-blue accents on select wording (hero line, overlines, tags, stats, footer outline).
- **Contact / lead capture:** working form → `POST /api/leads` (stored in MongoDB `leads`), success/error toasts. `GET /api/leads` lists submissions.
- Real contact info: info@rhp.com, Privacy@rhp.com, (248) 626-0737, HQ 31200 Northwestern Hwy, Farmington Hills, MI 48334, LinkedIn/YouTube "RHP Properties".

## APIs
- `POST /api/leads` {name,email,phone?,message} → saved lead
- `GET /api/leads` → list (newest first). NOTE: currently unauthenticated (no admin login yet).

## Backlog / Next
- **P1:** Email notification on new lead (Resend integration) instead of DB-only.
- **P1:** Simple admin view (auth) to read leads in-app.
- **P2:** CMS/editable content; multi-page (About, Communities directory, Careers).
- **P2:** SEO meta/OG tags, analytics, mobile Lighthouse pass, real community photos.
