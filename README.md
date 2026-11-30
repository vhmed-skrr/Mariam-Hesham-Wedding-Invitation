# Champagne Lace — Wedding Invitation

A mobile-first, zero-build static wedding invitation website built with plain HTML, CSS, native ES Modules, and locally vendored GSAP + ScrollTrigger.

---

## How to Personalize (2 Steps)

You do **not** need to edit any HTML, CSS, or JavaScript code to customize this invitation for your wedding.

### 1. Edit Couple, Date, Venue, & Copy
Open [`config/invitation.config.js`](config/invitation.config.js) and update:
- `meta`: `title`, `description`, `lang`
- `couple`: `partnerOne`, `partnerTwo`, `displayNames`
- `event`: `isoDateTime` and `endIsoDateTime` (keep the explicit timezone offset, e.g. `+02:00` for Cairo winter time), `monthDisplay`, `dayDisplay`, `yearDisplay`, `timeDisplay`, `dressCode`
- `dateReveal`: `tiles` (`day`, `month`, `year`)
- `countdown`: `dateLabel`, `subtitle`, `icsFilename`
- `venue`: `name`, `address`, `mapEmbedQuery`, `directionsQuery`
- `gallery`: `items` (`alt` descriptions; add or remove items if needed)

### 2. Replace Photos, Music, & Share Image
Replace the files inside `assets/` using the **exact same filenames and formats** (listed in [`docs/ASSETS.md`](docs/ASSETS.md)):
- **Gallery photos**: `assets/album-1.webp` through `assets/album-4.webp` (portrait WebP, `~640x1000` / `~640x1100`, no transparency)
- **Background music**: `assets/song.mp3`
- **WhatsApp / Link preview image**: `assets/og-image.webp` (`1200x630` WebP)
- *(Optional)* Replace any decorative/envelope WebP slots in `assets/` if you have custom artwork matching [`docs/ASSETS.md`](docs/ASSETS.md).

> **Important:** After deploying to your real domain, update the `og:image` and `twitter:image` URLs in `index.html` to full `https://your-domain.com/assets/og-image.webp` URLs if your social platform requires absolute URLs for link previews.

---

## Preview Locally

Run any static file server from the project root:

```bash
python -m http.server 8124
```

Then open:
- Full experience (starts with Envelope Gate): `http://localhost:8124/`
- Skip Envelope Gate: `http://localhost:8124/?skip=1`
- Test Countdown at a specific time: `http://localhost:8124/?skip=1&now=2027-01-15T17:59:55%2B02:00`

---

## Deploy for Free (Cloudflare Pages — Drag & Drop)

1. **Prepare the folder to upload**:
   Copy the deployable files (`index.html`, `assets/`, `config/`, `css/`, `js/`, `vendor/`) into a clean folder (do **not** include `_private-reference/` if you have one).
2. **Create a Cloudflare account**:
   Go to [dash.cloudflare.com](https://dash.cloudflare.com/) and sign up for a free account.
3. **Upload via Direct Upload**:
   - In the left sidebar, click **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
   - Give your project a name (for example, `amira-and-yusuf`).
   - Drag and drop your folder (or ZIP) into the upload box and click **Deploy site**.
   - Within seconds you will get a live `https://amira-and-yusuf.pages.dev` URL you can share on WhatsApp.

### Connect a Custom Domain
1. Open your project in **Workers & Pages** → **Custom domains** → **Set up a custom domain**.
2. Enter your domain (for example, `amiraandyusuf.com` or `invite.yourdomain.com`).
3. Follow the prompt to point your domain's DNS (`CNAME` record) to your `.pages.dev` URL (if your domain uses Cloudflare DNS, Cloudflare configures this automatically).
4. Wait a few minutes for SSL (`https://`) to activate automatically.

## Developer & Testing Query Parameters
- `?skip=1` — Skips the envelope gate and disables all pacing/scratch locks.
- `?pace=off` — Keeps the envelope gate but disables first-visit pacing locks.
- `?reset=1` — Clears first-visit memory (`localStorage` key `invite_pass_v1`) to test first-visit pacing again.
- `?now=<ISO>` — Overrides the current clock for deterministic countdown testing (e.g. `?now=2026-12-12T18:00:00+02:00`).
