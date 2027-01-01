# ByteBurst Tech Website

A polished static website for a web development and custom software studio. The site is designed to deploy directly to Vercel.

## Pages

- `index.html` - homepage with hero, services, portfolio preview, process, and contact CTA.
- `about.html` - resume-based profile page for Mohsin Arif with experience, skills, projects, and education.
- `js/globe.js` - canvas globe in the homepage hero, centred on Lahore.
- `js/theme.js` and `js/site.js` - light/dark theme, mobile menu, scroll reveals.
- `css/styles.css` - design tokens and public page styles. `css/admin.css` - admin dashboard only.
- `js/waves.js` - animated wave background used in page headers.
- `images/brand/` - ByteBurst logo files (SVG and PNG), favicon, and social card.
- `files/Mohsin-Arif-CV.pdf` - the downloadable CV. Replace the file to update it.
- `images/covers/` - artwork shown for projects that still use a stock placeholder image.
- `services.html` - service overview.
- `portfolio.html` - dynamic portfolio grid loaded from the projects API.
- `contact.html` - contact form that submits to the messages API.
- `admin.html` - secure admin dashboard for project editing, multi-image project galleries, message review, and password updates.
- `js/contact.js` - contact-message submission for the admin dashboard.
- `privacy.html` and `terms.html` - basic legal pages.

## Local Use

Open `index.html` directly in a browser, or run a static server from this folder.

```bash
npm run dev
```

## Vercel Deployment

On Vercel, use:

- Framework preset: `Other`
- Build command: `npm run build`
- Output directory: `.` 

The included `vercel.json` enables clean URLs, basic security headers, image caching, static assets, and `/api/*` Vercel Functions.

## Required Vercel Setup

Create a Vercel Blob store and connect it to this project. Vercel will provide `BLOB_READ_WRITE_TOKEN`.

Add these environment variables in Vercel:

- `BLOB_READ_WRITE_TOKEN` - created by Vercel Blob.
- `ADMIN_PASSWORD_HASH` - SHA-256 hash of your admin password.
- `ADMIN_SESSION_SECRET` - a long random secret for signing admin sessions.
- `RESEND_API_KEY` - Resend API key for contact-form email notifications.
- `CONTACT_TO_EMAIL` - Gmail address that should receive contact notifications.
- `CONTACT_FROM_EMAIL` - verified sender address, for example `ByteBurst Tech <onboarding@resend.dev>` for testing or your verified domain sender for production.

Generate an admin password hash locally:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('YOUR_PASSWORD').digest('hex'))"
```

## Notes

- The contact form stores messages through `/api/messages` using Vercel Functions and Vercel Blob, then sends a notification email when Resend is configured.
- The admin page uses a server-side password hash check and signed HTTP-only session cookie. Password updates are stored as a hashed Blob record and fall back to `ADMIN_PASSWORD_HASH` until changed.
- Project images uploaded from Admin are saved to Vercel Blob. Keep files reasonably small for fast upload and display.
- Add a real profile photo as `images/profile.jpg`, `images/profile.png`, or `images/profile.webp` and the About page will display it automatically.
- Fonts (Sora, Manrope) are self-hosted in `fonts/` under the SIL Open Font License.
