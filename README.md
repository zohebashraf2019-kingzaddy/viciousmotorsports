# VMS Tires & Suspension — cinematic website

Website for **VMS Tires & Suspension** (aka Vicious Motorsports), 465 Tacchino St, Reno, NV 89512.
Built by [Nexora Digital LLC](https://www.nexoradigital.live).

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Three.js / React Three Fiber / Drei · GSAP ScrollTrigger · Lenis · Framer Motion · React Hook Form + Zod · Supabase · Resend · Vercel

---

## What's on the site

| Section | Notes |
|---|---|
| **Cinematic hero** | VMS's own shop footage, headlight-flash reveal, slow push-in. Mobile gets a vertical clip. |
| **Scroll-driven 3D build** (`#experience`) | 600vh pinned section. GSAP ScrollTrigger maps scroll → 0–1 progress → a fully **procedural** Three.js corner assembly (tire, split-spoke wheel, drilled rotor, red caliper, coilover, control arm, yellow lift). Six chapters: roll in → lift → wheel off / brakes → wheels & tires → alignment (laser + target) → lower & book. Fully reversible. No external 3D models needed. |
| **Service selector** | 8 VMS services. Hover/click swaps the cinematic visual (shop video or photo) + copy + book button. Keyboard accessible. |
| **Booking** | Real form → Supabase → Resend emails to shop + customer → customer status page → staff `/admin` dashboard to confirm / reschedule / decline. Requests are never shown as confirmed until staff confirm. |
| About, Reviews, Gallery, FAQ, Contact, Footer | All driven by `config/`. |
| SEO | AutoRepair + TireShop JSON-LD, FAQPage + Service JSON-LD, per-service pages with metadata, sitemap, robots, OG image, canonical URLs. |

### Fallbacks
- **No WebGL or `prefers-reduced-motion`** → the 3D section becomes a static photo story; hero shows a still.
- **Low-power / mobile** → "lite" 3D (fewer segments, no reflections, capped DPR).
- **Off-screen** → the 3D canvas stops rendering; hero video pauses.
- **Supabase / Resend not configured** → the booking API returns a clear "call us" message (no fake success).

---

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in values (see below)
npm run dev                  # http://localhost:3000
```

The site runs without any env vars — only booking/contact submission need Supabase/Resend.

## Edit content (no code changes needed)

| File | What it controls |
|---|---|
| `config/business.ts` | Name, phone, email, address, **hours**, financing, brands, Google rating/links, socials, hero headline, owner-approved review quotes, footer credit |
| `config/services.ts` | Services: name, copy, bullets, video/photo, SEO keywords |
| `config/experience.ts` | Copy for the 6 scroll chapters |
| `config/gallery.ts` | Gallery photos + alt text |
| `config/faqs.ts` | FAQ questions/answers (also feeds FAQ structured data) |

### ⚠️ Confirm with the owner before launch
- **Hours** — not provided yet. Every day is `null`, so the site shows "Call for current hours". Fill in `business.hours`.
- **Google rating / review count** (`5.0`, `51`) — update when they change.
- **Review quotes** — `business.reviews` is empty on purpose. Only add real, owner-approved quotes.
- **Google "write a review" link** — replace with `https://search.google.com/local/writereview?placeid=PLACE_ID` once you have the Place ID.
- **Geo coordinates** in `business.geo` are approximate.
- Service bullets, FAQ answers, privacy policy and terms are templates written from VMS's public listings.

## Supabase setup (appointments)

1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run. This creates `appointments`, `contact_messages` (RLS on, no public access) and a private `vehicle-photos` bucket.
3. Project Settings → API → copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL` and **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (server only — never expose).

## Resend setup (email)

1. Create an account at resend.com, verify a domain you own (DNS records).
2. Create an API key → `RESEND_API_KEY`.
3. `EMAIL_FROM="VMS Tires & Suspension <booking@yourdomain.com>"` (must be on the verified domain).
4. `BUSINESS_NOTIFY_EMAIL` = where new requests go (defaults to Vmstires@gmail.com).

## Staff dashboard

Set `ADMIN_PASSWORD`, then visit `/admin`. Each request shows customer, vehicle, service, notes and photo. Pick a date/time, add an optional note, and **Confirm / Reschedule / Decline / Done** — the customer is emailed automatically and their status page (`/booking/status/[id]?t=token`) updates.

## Environment variables

See `.env.example`. Summary:

| Var | Required for |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | canonical URLs, sitemap, emails (set to the live domain) |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | bookings, contact, photos |
| `RESEND_API_KEY`, `EMAIL_FROM`, `BUSINESS_NOTIFY_EMAIL` | emails |
| `ADMIN_PASSWORD` | `/admin` |
| `NEXT_PUBLIC_GA_ID` | Google Analytics (loads only after cookie consent) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console meta tag |

## Deploy to Vercel

1. Push to GitHub (`viciousmotorsports`).
2. vercel.com → **Add New → Project** → import the repo (framework auto-detected: Next.js).
3. Add the env vars above (Production + Preview) → **Deploy**.
4. Add the custom domain under Settings → Domains, then set `NEXT_PUBLIC_SITE_URL` to it and redeploy.
5. Google Search Console → add property → submit `https://DOMAIN/sitemap.xml`.
6. Link the website from the Google Business Profile, Instagram bio and Facebook page.

## Assets

```
public/
├── branding/   logo.png/webp (from VMS's round logo), icon-192, og-image.jpg
├── videos/     hero, hero-mobile, wheels, tires, lowering, brakes, tpms, accessories, booking (H.264, no audio, faststart)
├── images/     posters for each clip + gallery/ (real VMS builds & storefront)
├── models/     (empty — the 3D scene is procedural; drop GLBs here if you ever replace it)
└── frames/     (empty — reserved for an image-sequence version of the hero)
```

All photos/video are VMS's own content supplied by the owner. To swap a clip, re-encode with:

```bash
ffmpeg -i input.mov -an -vf "scale=1280:-2" -c:v libx264 -preset veryfast -crf 26 -pix_fmt yuv420p -movflags +faststart public/videos/hero.mp4
```

## Project structure

```
app/            pages (home, services, services/[slug], about, booking, booking/status/[id], contact, admin, privacy, terms), API routes, sitemap/robots/manifest
components/     Navbar, MobileNavigation, Loader, CinematicHero, ScrollAnimation, ServiceSelector, BookingForm, GoogleReviews, Footer, Analytics
components/three/  GarageScene (canvas, lights, camera path), WheelAssembly (procedural geometry)
components/sections/  About, BookingSection, Contact, ContactForm, FAQ, FinancingBand, Gallery
config/         all editable business content
lib/            supabase, email, validation, admin auth, JSON-LD
supabase/       schema.sql
```
