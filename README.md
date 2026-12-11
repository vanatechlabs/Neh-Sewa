# Neh Seva · नेह सेवा

_Small gifts. Real warmth. · छोटा दान, सच्ची गरमाहट।_

A bilingual (English + Hindi) donation website for a **private, individual-run seva initiative**:
Ann Daan (food), Vastra Daan (blankets and warm clothes) and Gau Seva (care for street cows).

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, next-intl, GSAP, Lenis,
Embla, react-hook-form + zod, Resend and qrcode.react.
Fonts: **Inter** for English (the same family as the Moksha Voyage admin) and **Mukta** for Hindi.

> **Honesty first.** The site says, in both languages, that Neh Seva is not a government body
> or a registered NGO and that donations get no 80G receipt. It accepts only Indian bank accounts
> and UPI. It never invents numbers, photos or testimonials: empty sections hide themselves in
> production, and labelled **DEMO** content appears only while you run `npm run dev`.

---

## 1. Run it

Needs **Node.js 20.9 or newer**.

```bash
npm install
cp .env.example .env.local      # then fill in the values (see section 6)
npm run dev                     # http://localhost:3000 → redirects to /en
```

| Command              | What it does                                                            |
| -------------------- | ----------------------------------------------------------------------- |
| `npm run dev`        | Development server (shows DEMO content and setup hints)                 |
| `npm run build`      | Production build (all pages are static)                                 |
| `npm start`          | Serve the production build                                              |
| `npm run lint`       | ESLint                                                                  |
| `npm run typecheck`  | TypeScript check                                                        |
| `npm run check:i18n` | Checks that `en.json` and `hi.json` have the same keys and placeholders |
| `npm run format`     | Prettier (with Tailwind class sorting)                                  |

---

## 2. Before you go live (checklist)

While developing, anything still missing shows as a dashed `[phone]`, `[UPI ID + payee name]`
etc. In production those spots simply disappear, so fill them in first.

1. **`src/data/site.ts`**: your name, city, phone (display and digits), email (optional),
   a short note in your own words, your photo (optional), **UPI ID** and the **payee name
   exactly as the bank shows it**, social links (optional) and a Google Maps embed URL (optional).
2. **`src/data/donations.ts`**: set the real local price of each item.
3. **Photos**: add your own (section 4). Until then the site uses original placeholder art.
4. **`.env.local`** (or your host's environment variables): `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`,
   `CONTACT_TO_EMAIL`, `MAIL_FROM`.
5. **Policies** in `src/data/legal.ts`: read them and change anything that does not match how you work.
6. **Blog**: the three guides in `src/data/blogs.ts` are drafts. Read and adjust them.
7. Run `npm run check:i18n`, `npm run lint` and `npm run build`.

---

## 3. Edit text in both languages

There are two kinds of text:

**Interface text** (buttons, headings, labels, errors) lives in
`messages/en.json` and `messages/hi.json`. Both files must have **exactly the same keys**.
Change the value, never the key:

```json
// messages/en.json
"finalBanner": { "title": "Someone is waiting for warmth tonight." }
// messages/hi.json
"finalBanner": { "title": "आज रात कोई गरमाहट का इंतज़ार कर रहा है।" }
```

Words in `{curly}` brackets are placeholders (e.g. `{amount}`); keep them in both languages.
Run `npm run check:i18n` after editing.

**Content** (services, FAQs, blog posts, gallery captions, Hisaab entries, policies) lives in
`src/data/*.ts`, where every text is written as `{ en: "…", hi: "…" }`:

| File           | Content                                                                       |
| -------------- | ----------------------------------------------------------------------------- |
| `site.ts`      | Who runs it, phone, UPI, socials, map                                         |
| `hero.ts`      | The three hero slides                                                         |
| `services.ts`  | Ann Daan, Vastra Daan, Gau Seva pages (need, approach, where money goes, FAQ) |
| `donations.ts` | Items and prices, quick amounts, min/max                                      |
| `gallery.ts`   | Gallery photos/videos and "Recent work" drives                                |
| `helpers.ts`   | Helper and testimonial videos (with written consent only)                     |
| `hisaab.ts`    | Open accounts: every rupee in and out                                         |
| `blogs.ts`     | Blog posts                                                                    |
| `faqs.ts`      | Donate and volunteer FAQs                                                     |
| `legal.ts`     | Privacy, terms and refund policies                                            |
| `nav.ts`       | Menu order                                                                    |

Write Hindi naturally in Devanagari, not word for word.

---

## 4. Change photos and videos

Put files in `public/` and point to them from the data files. Use only photos you took or have
permission to use. **Never show identifiable children or people receiving help without consent.**

| Where         | Field                                                                                   | Example                                              |
| ------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Hero slides   | `media.src`, `media.video` in `src/data/hero.ts`                                        | `/images/hero/vastra.jpg`, `/videos/hero-vastra.mp4` |
| Service pages | `media.src`, `photos[].src` in `src/data/services.ts`                                   | `/images/services/ann-1.jpg`                         |
| Founder photo | `owner.photo` in `src/data/site.ts`                                                     | `/images/founder.jpg`                                |
| Gallery       | add an entry in `galleryItems` (`src/data/gallery.ts`)                                  | see the commented example                            |
| Recent work   | add an entry in `recentWork` (`src/data/gallery.ts`)                                    | newest first                                         |
| Helper videos | add an entry in `helpers` (`src/data/helpers.ts`) with `video`, `poster` and `captions` | `/videos/asha.mp4`, `/videos/asha.en.vtt`            |
| Blog covers   | `cover.src` in `src/data/blogs.ts`                                                      | `/images/blog/hisaab.jpg`                            |

Tips:

- Photos: JPG or WebP, about 2000 px on the long side. Next.js resizes them automatically.
- Hero videos: muted MP4 (H.264), 10–20 seconds, under 4 MB. A photo is used as the poster.
- Helper videos: always add captions (`.vtt`) so people can follow without sound.
  Videos never autoplay with sound; the player starts muted with captions on.
- Gallery `width`/`height` must be the photo's real pixel size (it keeps the masonry layout stable).

**Logo**: the master file is `public/logo.webp`. The navbar and mobile menu show the full
logo with its white background removed (light-text version on the dark top bar, original colours
on the scrolled ivory pill). The footer, favicon, preloader and page transition use the round
emblem cut from it. The social share image also shows the full logo. If you replace
`public/logo.webp`, run `npm run logo` to rebuild everything in `public/brand/`.

**Favicon**: your icon set lives in `public/` (`favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`,
`apple-touch-icon.png`, `android-chrome-192x192.png`, `android-chrome-512x512.png`). Replace those files
to change it; the links are set in `src/app/[locale]/layout.tsx` and `src/app/manifest.ts`.

When the gallery, helpers or Recent work lists are empty, those sections are hidden in
production and the Gallery/Stories pages show a short honest note instead.

---

## 5. UPI ID, amounts and the Hisaab

**UPI**: set `upi.id` and `upi.payeeName` in `src/data/site.ts`. The Donate page then shows a
QR code and a "Pay with a UPI app" button with the exact amount filled in. Until both are set it
shows a "UPI details are being set up" note instead of a QR code.

**Amounts**: in `src/data/donations.ts`:

- `donationItems`: each item's `price` (one unit, in rupees) and its name/unit in both languages
- `quickAmounts`: the quick buttons on the Donate form
- `MIN_AMOUNT`, `MAX_AMOUNT`: allowed total (most UPI apps cap a payment at ₹1,00,000)
- `featuredItemIds`: which items appear as cards on the Home page

**Hisaab** (`src/data/hisaab.ts`): add one entry for every amount received (`kind: "in"`) and
every purchase (`kind: "out"`). For purchases add `quantity` and `impact`
(`meals`, `blankets`, `clothes` or `cowDays`) and put the bill in `public/bills/`.
The Home page counters are **calculated only from these entries**, so they are always real.
Never list donor names unless the donor asked.

The donation form never marks a payment as received. It emails you the details (including the
UTR and the optional screenshot). You check the bank account and confirm on WhatsApp yourself.

---

## 6. Set the email key (Resend)

Form submissions (donation details, volunteers, messages) are emailed to you through
[Resend](https://resend.com).

1. Create a free Resend account and an **API key**.
2. In `.env.local` (and later in Vercel):
   ```bash
   NEXT_PUBLIC_SITE_URL=https://your-domain.in
   RESEND_API_KEY=re_...
   CONTACT_TO_EMAIL=you@example.com          # comma-separate for more than one
   MAIL_FROM="Neh Seva <onboarding@resend.dev>"
   ```
3. `onboarding@resend.dev` works for testing (it can only send to your own Resend email).
   To send from your own address, verify your domain in Resend and change `MAIL_FROM`,
   e.g. `"Neh Seva <seva@your-domain.in>"`.

If email is not set up or fails, the forms do not lose anything: visitors see a
**"Send on WhatsApp"** button with their details pre-filled (once your phone is in `site.ts`).

Every API route validates with the same zod schemas as the forms and checks the file type
by its real bytes (JPG/PNG/WebP, max 3 MB). It also has a hidden honeypot field, rejects
cross-site posts and allows 5 submissions per 10 minutes per visitor. The rate limit lives in
server memory, so on serverless hosts it is a speed bump rather than a hard wall.

---

## 7. Deploy on Vercel

1. Push the project to a GitHub repository (`.env.local` is git-ignored; keep it that way).
2. On [vercel.com](https://vercel.com/new), **Import** the repository. The framework is detected automatically.
3. Add the environment variables from section 6 under **Settings → Environment Variables**.
   Set `NEXT_PUBLIC_SITE_URL` to your final domain (used for SEO, sitemap and share links).
4. **Deploy**. Add your domain under **Settings → Domains**, then redeploy so the URL is baked in.
5. Check `https://your-domain.in/sitemap.xml` and submit it in Google Search Console.

---

## 8. How it is built (for developers)

```
messages/           en.json, hi.json (identical keys)
public/images/placeholders/   original SVG placeholder art
src/proxy.ts        locale routing (Next 16 "proxy", formerly middleware)
src/i18n/           next-intl routing, request config, navigation helpers
src/app/[locale]/   pages (all statically generated for /en and /hi)
src/app/api/        donation, volunteer, contact (route handlers)
src/components/     layout, home, forms, gallery, media, ui, motion, three, hisaab
src/data/           all content (bilingual)
src/lib/            gsap, validations, mail, rateLimit, seo, utils, locale, fonts
src/hooks/          useReducedMotion, useScrollDirection, useDevicePower
scripts/            check-messages.mjs (translation parity)
```

Notes:

- **Static rendering**: every page calls `initLocale(params)` (which calls `setRequestLocale`).
  `[locale]/loading.tsx` and `[locale]/not-found.tsx` are client components on purpose; as server
  components they would make every page dynamic.
- **Motion**: GSAP (ScrollTrigger, SplitText, Flip, DrawSVG) with `useGSAP` cleanup and
  `gsap.matchMedia()`. Everything respects `prefers-reduced-motion`. Content is visible without
  JavaScript (a CSS failsafe reveals anything waiting to animate). One-shot reveals use an
  IntersectionObserver; only scrubbed/pinned effects use ScrollTrigger.
- **Hindi text** is split by words only (never characters) and never masked, so matras stay intact.
- **Preloader** plays once per browser session and never for reduced-motion visitors.
- **Hero**: the first slide is the muted video (`/videos/hero-v1.mp4`, no overlay, no text). It plays
  once from the start and the slideshow moves on when it ends; the other slides last 6 seconds.
- **Cursor** (desktop only): a transparent circle with a centre dot, no effects. Text fields keep
  the normal caret; touch screens and reduced-motion visitors get the native cursor.
- **Smooth scroll** (Lenis) runs only for mouse/trackpad users; touch screens use native scrolling.
- **Accessibility**: semantic landmarks, skip link, focus styles, keyboard support for the hero,
  menus, accordions, filters and dialogs, captions on videos, alt text in both languages.

### Quality checks run before handover

- ESLint clean, TypeScript strict, production build passes (48 static pages + 3 API routes).
- Translation check: 471 keys match in both languages.
- axe-core (WCAG 2.1 AA): no violations on the pages tested in both languages.
- No horizontal overflow at 390 px and 1440 px. Layouts use Tailwind breakpoints for
  360/768/1024/1440/1920 px.
- Lighthouse (local production build): Accessibility 97–100, Best Practices 100, SEO 92
  (100 once `NEXT_PUBLIC_SITE_URL` matches the real domain). Performance was about 80 on
  desktop and 65–70 on simulated mid-range mobile. The animation-heavy design (GSAP, split
  text, pinned sections) costs main-thread time on slow phones; real photos also improve the
  LCP score, because Chrome ignores low-detail placeholder art when it measures LCP.
