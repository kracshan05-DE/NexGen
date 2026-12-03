# Nexgen Facility Management — website

Marketing site and enquiry dashboard for Nexgen Facility Management, built as a production Next.js application. The design follows the client's approved HTML design (V13): layout, colours, typography, copy, photos and logos. The technical implementation is new. What changed and why is listed under [Changes from the V13 design](#changes-from-the-v13-design).

## What is in here

| Part | Where | Notes |
|---|---|---|
| Public website | `/` | Static, served from the CDN. |
| Enquiry form | `/#contact`, and a pop-up from every "Request a quote" button | Saves each enquiry to Supabase and emails it to sales@nexgen-facilities.com. |
| Sign-in and sign-up | `/admin/login`, `/admin/signup` | Supabase Auth, email and password. A normal sign-in for anyone. |
| Enquiry dashboard | `/admin/dashboard` | Only for accounts whose role is `admin`. |

## Stack

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript | Public pages are rendered to HTML at build time, so they load fast and search engines can read them. Admin pages render per request. |
| Styling | CSS Modules plus design tokens in `src/app/globals.css` | Keeps the client's CSS almost unchanged, so the design matches the original. |
| Fonts | Self-hosted Inter, Space Grotesk, IBM Plex Mono | No request to Google, no layout shift when fonts load. |
| Images | `next/image` | Resized per device and served as AVIF or WebP. |
| Database and sign-in | Supabase (Postgres, Auth) | Same as the Tapro and Hospo Fresh projects. |
| Email | Resend (HTTP API, no SDK) | Sends each enquiry to the sales inbox. |
| Hosting | Vercel | Same as the Tapro and Hospo Fresh projects. |

There is no CMS for page content. It changes a few times a year, so it lives in typed files under `src/content/`.

## Run it locally

Requires Node.js 20.9 or newer (22 recommended).

```bash
npm install
cp .env.example .env.local   # fill in the Supabase values to use the admin area
npm run dev                  # http://localhost:3000
```

With no environment variables set, the public site and the enquiry form still work in development: the lead is printed in the terminal instead of being saved. The admin pages show a "not set up yet" notice.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run check` | Lint, type-check and unit tests (run before every push) |

## Set up Supabase

Use a **new** Supabase project, separate from Tapro.

### 1. Create the tables and rules

Open **SQL Editor**, paste the whole of `supabase/schema.sql`, and run it. It is safe to run again.

**Already set up with the earlier version?** Run the file again. It adds the new columns (`request_type`, `service`), makes the old form's facility type optional and keeps every existing enquiry.

### 2. Copy the keys

From **Project Settings → API keys**:

| Supabase value | Environment variable |
|---|---|
| Project URL | `SUPABASE_URL` |
| Publishable key (older projects: `anon`) | `SUPABASE_PUBLISHABLE_KEY` |
| Secret key (older projects: `service_role`) | `SUPABASE_SECRET_KEY` |

### 3. Configure sign-in

Under **Authentication**:

- **URL Configuration → Site URL**: the live site address.
- **URL Configuration → Redirect URLs**: add `https://YOUR-DOMAIN/admin/login`. The confirmation email's link lands there.
- **Sign In / Providers → Email**: keep **Confirm email** on, and set the minimum password length to 10 to match the sign-up form.
- Supabase's built-in email sender is limited to a few messages an hour. For real use, add custom SMTP under **Authentication → Emails**.

### 4. Make someone an admin

1. The person creates a login at `/admin/signup` and confirms their email. That gives them a row in the `users` table with the role `user`.
2. Change their role to `admin`. Either open **Table Editor → users** and edit the `role` cell, or run this in the SQL Editor:

```sql
update public.users set role = 'admin'
where email = 'person@nexgenfm.com.au';
```

The next time they load the site while signed in, an **Admin dashboard** button appears in the header.

To remove access, set the role back to `user`:

```sql
update public.users set role = 'user'
where email = 'person@nexgenfm.com.au';
```

### 5. Close sign-up when the team is in

Once every staff member has an account, consider turning off **Allow new users to sign up** (Authentication → Sign In / Providers). The sign-up page then says that new accounts are switched off. An open sign-up page is not a data risk, because a new account has the role `user` and can see nothing, but closing it stops strangers creating accounts and triggering confirmation emails.

## How access is controlled

Sign-in is a normal sign-in. Everyone lands back on the website afterwards. What they see next depends on their role in the `users` table:

| Role | Header shows | Dashboard |
|---|---|---|
| Not signed in | Sign in | Sent to the sign-in page |
| `user` (every new account) | Sign out | Sent back to the website |
| `admin` | Admin dashboard, Sign out | Opens |

The button is only a convenience. Hiding a button is not security, so three separate layers stand between a login and the enquiries, and the last one does not depend on this codebase being correct:

1. **Proxy** (`src/proxy.ts`) sends signed-out visitors to the sign-in page and keeps sessions fresh.
2. **Server check** (`src/lib/admin/session.ts`): every admin page and action verifies the session with Supabase and confirms the role is `admin`. Anyone else is sent back to the website.
3. **Database rules** (`supabase/schema.sql`): row level security lets a login read or change enquiries only if its row in `public.users` has the role `admin`. Nobody can change their own role from the website; roles are changed in Supabase.

Other points:

- The dashboard reads data as the signed-in person, not with the secret key, so layer 3 applies to every query.
- Admins can change an enquiry's status and notes only. The enquirer's details are read-only at the database level.
- Every status change, notes change and deletion is written to `enquiry_events` by a database trigger, with who did it and when. The website cannot edit or delete that history.
- Session cookies are HttpOnly, so page scripts cannot read them.
- The secret key is used in one place: saving a new enquiry from the public form.

### How the header knows who is signed in

The public pages are static files, so they cannot know who is looking at them. Signing in sets a small marker cookie (`nx_signed_in`) that holds no token. The header checks for it in the browser, and only if it is present asks the server (`/api/session`) for the real answer. Visitors who have never signed in cause no extra request, and the site stays fully static for them. Forging the marker achieves nothing: the answer still comes from the server.

## The dashboard

- **Pipeline**: New → Contacted → Quoted → Won, with a count for each. Click a stage to filter. Lost and Spam are separate views.
- **Each row** shows who it is from, what they asked for (quote request or site assessment, and the service if they came from a service card) and the start of their requirement.
- **Search**: by name, email, phone, service or reference.
- **Enquiry page**: contact details with reply-by-email and call buttons, the requirement, status, internal notes, and the change history.
- **Export CSV**: downloads the current view. Cells that a spreadsheet would run as a formula are neutralised.
- **Delete**: permanently removes an enquiry, for privacy requests. For junk, use the Spam status instead.

Dates are shown in Sydney time. Change `timeZone` in `src/content/site.ts` if the client prefers another.

## Environment variables

All are listed with comments in `.env.example`.

| Variable | Needed for |
|---|---|
| `SUPABASE_URL` | Saving enquiries and sign-in |
| `SUPABASE_PUBLISHABLE_KEY` | Sign-in and the dashboard |
| `SUPABASE_SECRET_KEY` | Saving enquiries from the public form. Server only. |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, social cards, and the link in confirmation emails. Set when the real domain is connected. |
| `RESEND_API_KEY`, `ENQUIRY_FROM_EMAIL` | Emailing each enquiry to the sales inbox. See [Enquiry emails](#enquiry-emails). |
| `ENQUIRY_TO_EMAIL` | Optional. Defaults to `sales@nexgen-facilities.com`. Several addresses can be given, separated by commas. |
| `SHOW_PLACEHOLDER_CONTENT` | Preview deployments only. |

Each enquiry is saved to Supabase and emailed at the same time. If one of the two fails, the other still delivers it and the failure is logged. If both fail, the form tells the visitor it could not send and shows the phone number. It never reports success for a lead that went nowhere.

## Enquiry emails

Every enquiry is emailed to **sales@nexgen-facilities.com** through [Resend](https://resend.com). The subject names the request, the service and the person, for example `Quote request: Window cleaning from Alex Nguyen [NX-7K2M9Q]`. Pressing **Reply** in the mail app replies to the enquirer.

Set-up, once:

1. Create a Resend account and add the domain **nexgenfm.com.au** (Domains → Add domain).
2. Resend lists a few DNS records (an MX and a TXT record on a `send` subdomain, and a DKIM TXT record). Add them in GoDaddy's DNS for **nexgenfm.com.au** and wait for Resend to show the domain as verified.
3. Create an API key with sending access only.
4. In Vercel, add `RESEND_API_KEY` and `ENQUIRY_FROM_EMAIL` (for example `Nexgen Website <enquiries@nexgenfm.com.au>`), then redeploy.
5. Send a test enquiry and check that it arrives at sales@nexgen-facilities.com, not in spam.

The sending address is on the website's domain, nexgenfm.com.au. Nothing changes on **nexgen-facilities.com**, so Nexgen's existing mailboxes are not affected. The `send` subdomain records do not touch the main domain's own email either.

## Deploy to Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository. The defaults are correct.
2. Under **Settings → Environment Variables**, add the variables above for **Production**, with `NEXT_PUBLIC_SITE_URL=https://nexgenfm.com.au`. Add `SHOW_PLACEHOLDER_CONTENT=true` for **Preview** only.
3. Deploy. Environment variable changes need a redeploy to take effect.
4. Under **Settings → Domains**, add `nexgenfm.com.au` and `www.nexgenfm.com.au`. Vercel shows the DNS records to use. In GoDaddy, replace the two records that currently point at Netlify (the `A` record for `@` and the `CNAME` for `www`) with Vercel's values. Leave every other record alone.
5. Run the [live checks](#live-checks-after-deploying).

## Hero image and video

The hero uses the V13 photo, `public/hero-banner.jpg`. V13 has no video, so the earlier `hero-loop.mp4` was removed. To use a video again, add it to `public/` with that exact name and redeploy:

| File | Use |
|---|---|
| `public/hero-banner.jpg` | Still image. Also shown to visitors who have "reduce motion" switched on. |
| `public/hero-loop.mp4` | Optional looping background video. H.264, no audio track, ideally under 4 MB. |

The site checks for them when it builds. Without the image, the hero uses a built-in photo; without the video, it shows the still image only.

## Where to edit content

| To change | Edit |
|---|---|
| Phone, email, ABN, cities, social links, hero stats | `src/content/site.ts` |
| Licence and certification badges | `src/content/certifications.ts` |
| "Our work" photos and captions | `src/content/work.ts` and `src/assets/work/` |
| Client logos | `src/content/social-proof.ts` and `src/assets/partners/` |
| Services (text, photo, order) | `src/content/services.ts` |
| Industries | `src/content/industries.ts` |
| "Why choose us" and process stages | `src/content/why.ts` |
| FAQs | `src/content/faqs.ts` |
| Testimonials | `src/content/social-proof.ts` |
| Other photos | `src/assets/images/` |

In `site.ts`, any value set to `null` is treated as "not supplied yet" and is left off the page. For example, the LinkedIn and Facebook icons appear only once their links are filled in.

### Testimonials

The testimonials section is **hidden until real quotes are added**, as in V13. The original quotes were invented placeholders. Publishing invented testimonials as customer feedback is misleading, and in Australia it can breach the Australian Consumer Law.

To publish it, add real quotes to `testimonials` at the top of `src/content/social-proof.ts`. The section appears automatically.

To review the design with the original placeholder content, set `SHOW_PLACEHOLDER_CONTENT=true`. Each placeholder section is then shown with a visible "Preview only" label, and search engines are blocked. Use this on preview deployments only.

## Before launch: needed from the client

- [ ] Confirmation of the hero figures: 15+ years, 500+ facilities, 100% WHS compliant
- [ ] Confirmation that Nexgen holds a current Labour Hire Authority licence and IICRC Certified Firm status (both badges are shown)
- [ ] Whether to show the WorkSafe Victoria logo. It is left off: WorkSafe does not certify businesses, and its logo is a government mark. See `src/content/certifications.ts`
- [ ] Confirmation that each of the 15 client businesses is happy to have its logo shown
- [ ] Confirmation that the "Our work" photos may be published (two show client signage)
- [ ] Written confirmation that Nexgen holds a licence for the stock photos (see note below)
- [ ] Real testimonials, with permission to publish them
- [ ] Year established
- [ ] LinkedIn and Facebook page links
- [ ] The logo as an SVG file
- [ ] Review of the draft privacy policy (`src/app/privacy/page.tsx`), then set `legal.privacyPolicyApproved` to `true` in `site.ts`
- [ ] Who should have admin access
- [ ] Access to the domain's DNS

**Photo note.** The service photos came from the client and their source is unknown. Most are 736 px wide and two are 236 px wide, which are the sizes Pinterest serves, and at least one looks AI-generated. They look soft on large screens. The client is responsible for having the right to use them; get that confirmed in writing before launch.

## How the enquiry form works

1. **In the browser**, each field is checked as the visitor leaves it and again when they press the button. Messages appear under the field, and the first invalid field gets focus.
2. **On the server**, the same rules run again (`src/lib/enquiry.ts`). This is the check that counts, because anyone can post to the server without using the form. Both sides call one file, so they can never disagree.
3. The server also checks a hidden honeypot field and applies a rate limit of five valid submissions per address per ten minutes.
4. The page also sends what the visitor clicked: a quote request or a site assessment, and the service if they came from a service card. The server accepts only known values, so a tampered form cannot store anything else.
5. The enquiry is saved to Supabase and emailed. The visitor sees a confirmation with a reference such as `NX-7K2M9Q` only if at least one of those worked.

| Field | Rule |
|---|---|
| Full name | Required. 2 to 100 characters, including at least one letter. |
| Contact number | Required. Digits, spaces, `+`, `-` and brackets only; 8 to 15 digits. |
| Email address | Required. Must look like `name@domain.tld`. |
| Your requirement | Required. 10 to 2,000 characters. |

**Where the form appears.** Every "Request a quote", "Request a site assessment" and "Get a quote" button opens the form in a pop-up, so the visitor keeps their place on the page. The same form also sits in the contact section. Without JavaScript the buttons scroll to that section instead, and the form still posts to the server.

The rate limiter keeps its counts in memory, so on a serverless host it limits each running instance separately. It is a baseline, not a hard cap. If spam becomes a problem, add Cloudflare Turnstile and a shared limiter (Upstash), as on Hospo Fresh.

## Testing

`npm run test` runs the unit tests: form validation rules, rate limiter, lead delivery (database and email), search escaping, CSV export and date formatting.

Checked for the V13 update, in addition:

| Check | Result |
|---|---|
| Public site in a real browser: pop-up from each kind of button, service pre-fill, validation messages, saved rows, tampered values, honeypot, inline form, no-JavaScript, photo viewer, phone layout | 35 of 35 |
| Accessibility scan (axe), page and pop-up | No violations |
| No horizontal scrolling at 320, 360, 390, 768, 1024, 1280 and 1920 px | Passes |
| `supabase/schema.sql` on PostgreSQL 16: upgrading a database made with the previous version (run twice), and a fresh install | Passes. Older enquiries keep their data and stay searchable |
| Lighthouse, local production build | Desktop 100 in all four categories. Mobile 100 for accessibility, best practices and SEO; performance 83–94 across runs on a shared test machine |

The admin pages were type-checked and built against the new fields, but not clicked through against a live Supabase project. The [live checks](#live-checks-after-deploying) cover that.

### Live checks after deploying

Do these once on the deployed site. They cover what could not be tested locally.

1. Sign up at `/admin/signup`. Confirm the email arrives and its link opens the sign-in page.
2. Sign in. You should land on the home page with **Sign out** in the header and no **Admin dashboard** button.
3. In Supabase, open **Table Editor → users**. Your row should be there with the role `user`. Change it to `admin`.
4. Reload the site. The **Admin dashboard** button should appear. Click it.
5. Send an enquiry through the public form. It should appear in the dashboard, and the email should arrive at sales@nexgen-facilities.com.
6. Change its status and add a note. Reload and confirm both were kept and the history shows them.
7. Export the CSV and open it.
8. On a phone, open a "Get a quote" button on a service card and send the form.

## Phase 2 and not included

Planned for phase 2:

- **Forgotten-password page.** Until it exists, a person who forgets their password has to be deleted in Supabase (Authentication → Users) and sign up again, then be given the admin role again.

Not planned:

- **Sign in with Google.** Tapro has it; this site uses email and password only.
- **Per-service pages.** The data model has slugs ready for when long-form copy exists.
- **"Write a review" form.** V13 has one, but it sits in the hidden testimonials section and sent reviews nowhere. If wanted, it can be added with reviews saved to Supabase and approved from the dashboard before they appear.

## Changes from the V13 design

V13 was used as the design reference. Its code was not reused.

| Area | V13 | Now | Reason |
|---|---|---|---|
| Enquiries | Form sent nothing until a Web3Forms key was added; meanwhile it tried to open the visitor's mail app | Saved to Supabase and emailed to sales@nexgen-facilities.com | Enquiries were lost on any device without a mail app set up. |
| Page weight | 7.9 MB single file, 47 images embedded as text, logo embedded twice at 515 KB | Images resized per device and served as AVIF or WebP | Phones had to download everything before seeing anything. |
| Services, industries, on-site photos | Built by JavaScript in the browser | Server-rendered HTML | Search engines and no-JavaScript visitors saw empty sections. |
| Fonts | Loaded from Google | Self-hosted | Faster, no third-party request. |
| Estimator, "Who we are" section, team | Removed in V13 | Removed | Follows V13. |
| Quote pop-up | Four fields | Same four fields, plus validation messages, a reference number, and the service pre-filled from service cards | Lets the team see what was asked about. |
| Contact section | Centred text and two buttons | Text beside the form; buttons open the pop-up | The form also works without JavaScript. |
| Certification badges | Labour Hire Authority, WorkSafe Victoria, IICRC | Labour Hire Authority and IICRC | WorkSafe does not certify businesses. |
| Client logo strip | Moving, no way to stop it | Adds a "Pause logos" control; static row for reduce-motion | Accessibility (WCAG 2.2.2). |
| "Our work" gallery | Lightbox built with JavaScript only | Each photo is a real link; the viewer adds keyboard, swipe and focus return | Works for everyone. |
| Scroll animations | JavaScript; content hidden until the script ran | CSS scroll-driven animations; content visible where unsupported or with reduce-motion | Content never depends on a script to appear. |
| Footer | "ABN placeholder"; social icons linked to `#` | ABN 63 680 548 743; icons appear once real links are added | Placeholder text and dead links. |
| Colours | Faint grey and amber small text at about 3:1 contrast | Darkened to pass WCAG AA (4.5:1) | Accessibility. |
| SEO | Title and description only | Adds canonical URL, social card, sitemap, robots.txt and structured data | Search and link previews. |

## Notes

- `npm audit` reports issues in the ESLint toolchain (development only). `npm audit --omit=dev` reports none in what is deployed.
- Fonts are licensed under the SIL Open Font License 1.1, which permits self-hosting.
- The site loads no third-party scripts and sets no cookies for visitors who do not sign in. Signing in sets session cookies and a marker cookie. If analytics are added, update the privacy policy to match.
- Admin pages are excluded from search engines by `robots.txt` and a `noindex` tag.
