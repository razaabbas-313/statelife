# Advisor Website Template — Adil Quadri concept demo

A premium, single-page insurance / Takaful advisor website built with **Vite + vanilla JS/CSS** (no framework, ~16 KB gzipped JS).
Prepared by MarsevTech as a **Website Concept Demo**. It is *not* an official State Life site.

## Run locally
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # outputs ./dist
npm run preview   # serve the production build
```

## Re-skin for another advisor
Edit **`src/config/agent.js`** only:

| Field | Purpose |
|---|---|
| `name`, `initials`, `role`, `roleShort` | Identity |
| `verifiedAffiliation` | Leave `""` until confirmed. Then the site shows it instead of "Independent … advisor" |
| `whatsapp` (digits, e.g. `923001234567`), `phone`, `email`, `officeLocation`, `social` | Contact. **Empty = placeholder shown + action disabled** (no fake delivery) |
| `photo`, `heroImage` | Files in `/public`. Empty = placeholder / original illustration |
| `bio`, `bioIsPlaceholder` | Approved biography; set flag to `false` to hide the draft notice |
| `theme` | Colours → CSS variables |
| `services` | Solution cards + form topics |
| `demoMode`, `demoBadge`, `disclosure`, `privacyNote`, `siteTitle/Description/Url` | Mode, disclosures, SEO / Open Graph |

Product data and articles live in `src/data/content.js`; official links in the `official` export of the config.
SEO tags are injected at build time by `vite.config.js`.

## Conversion features
- Hero contains a one-click **quick plan finder** (goal chips jump into the full 4-step finder at step 2)
- Trust strip, goal-first solution cards, mid-page CTA band, featured **Platinum Plus “pay 3 years, covered 10” timeline** (from State Life’s own plan description)
- Sticky mobile action bar (WhatsApp / Call / Free Consultation) and a floating pill that appears after the hero
- Policyholder quick links (official login, E-pay, help desk, helpline)
- Short Urdu lines (Noto Nastaliq Urdu, RTL) — **have a native speaker proofread before launch**
- `testimonials: []` in config: add only real, permitted reviews; the section stays hidden until then

### State Life stats banner & product-range carousel
Both are driven by `stats` and `products` in `src/data/content.js`. Stat figures are State Life's published tiles (checked 30 Nov 2026; they count up on screen and the site does not state their period/currency) — re-verify before launch, or remove the banner. Product names/links are official; descriptions are our own summaries and no State Life images are used.

### Demo notice pop-up
While `demoMode` is true, a modal (text in `demoNotice` in the config) appears on every visit telling the client this is a demo and that more features/styling/customisation come in the real site. Add `?notice=0` to skip it. Set `demoMode:false` for production.

### Live WhatsApp preview for sales demos
Open the site with `?wa=923001234567` (your own number, international digits) to see every WhatsApp button live without editing code. Only works while `demoMode` is true and no number is configured; nothing is stored.

## Deploy to Vercel
1. Push the folder to GitHub (or run `npx vercel` in this directory).
2. Import in Vercel — framework preset **Vite**, build `npm run build`, output `dist`. No env vars needed.
3. Before launch: remove `<meta name="robots" content="noindex">` from `index.html`, set `siteUrl`, and replace `public/og-image.svg` with a 1200×630 PNG (most social crawlers ignore SVG).

## Needed from Adil before production
- Confirmed WhatsApp number, phone, email, office/hours, social links
- Real portrait photo and approved bio (no claims are made now)
- Confirmation of State Life authorisation / agent code and the exact wording permitted
- Written permission for any State Life logo/images (none are used; the identity is original)
- Licensed Pakistani family photography to replace the illustration
- Domain name, privacy policy wording, Urdu copy if desired (supply a real Urdu font + proofread text)

## Official facts used (read from statelife.com.pk on 30 Nov 2026 — re-verify)
Established 1972; self-description as largest life & health insurer; Window Takaful Operation licensed by SECP, trademark "Tayyab"; Takaful definition quote; five Takaful product names/entry ages/tenures; helpline 051-111-777-542; premium calculator URL.
Limitations: the category page's "Takaful Platinum Plus" link returned 404, so the `-plan` URL is used. State Life's brand page gives no colour/logo rules, so colours are *inspired by*, not copied. No explicit illustration-request procedure was found on the pages read. The official calculator listed only conventional plans. No premium figures are shown anywhere.

## Tested (Chrome, Playwright)
Widths 320/375/768/1280: no horizontal overflow, zero console errors. Mobile menu, accordion, 4-step finder, message generation, form validation, WhatsApp link (with a number injected) and disabled state (without), article dialog, discuss-CTA prefill, Esc handling, production build.

---

# Personalised lead links + dashboard

`/admin` is a password-protected dashboard. Add a lead (or import a CSV) and the site generates a personal link such as
`https://yourdomain.com/ali-raza`. That link opens this demo already filled with the lead's name, city, WhatsApp, email and photo,
and shows a personalised link preview (title + image) when pasted in WhatsApp/Facebook.
Every visit is tracked and shown on the dashboard.

**How it works:** `api/page.js` serves `index.html` with the lead's details inlined (`window.__LEAD__`), `src/lib/lead.js` applies them to the
`agent` config, `src/lib/track.js` reports activity to `api/track.js`, and `admin.html` + `src/admin/` is the dashboard (`api/leads.js`, `api/import.js`, `api/auth.js`).
Supabase stores leads + events; only the server (service-role key) can read them.

## One-time setup
1. **Supabase** (free): create a project -> SQL Editor -> paste and run `supabase/schema.sql`.
2. **Vercel**: import the repo (Vite preset). Add environment variables (see `.env.example`):
   `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Project Settings -> API -> *service_role*), `ADMIN_PASSWORD`, optional `SESSION_SECRET`.
3. Deploy, open `https://<your-site>/admin`, sign in.
4. Local testing needs the API routes: `npx vercel dev` (plain `npm run dev` shows the generic demo only).

## What the dashboard tracks
Opened? / how many views / time on site / how far they scrolled / which sections they reached / device + where they came from /
**hot actions** (tapped WhatsApp, Call, Email, submitted the form, used the plan finder). Engagement levels: Not opened -> Opened -> Engaged (45s+ or 50%+ scroll) -> Hot (any action).
Pipeline status (New / Link sent / Replied / Won / Lost) is set by you; "Send on WhatsApp" marks a lead as Link sent.
Your own previews are never counted (signed-in admin => `__NOTRACK__`); bots and link-preview crawlers are ignored. Form text is never sent anywhere.

## Notes
- Slugs are readable (`ali-raza`, `ali-raza-2`). Anyone who guesses a name can open that demo, so keep private notes in the *Notes* field only (never exposed).
- CSV columns: `name` (required), `whatsapp`, `city`, `email`, `photo`, `notes`. Up to 500 rows per import.
