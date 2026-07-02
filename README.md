# Recruiter Mailer — Resend POC

Fill in a job description once, upload a candidate CSV, and send outreach
emails via Resend. Each email has a fixed, professional template with a
"Yes, I'm interested" button — clicking it shows up on the dashboard
instantly, alongside opens/clicks/bounces from Resend's webhook.

## What's inside

- `app/page.js` — job details form + candidate CSV upload + send
- `app/dashboard/page.js` — live stats by job, including who clicked "interested"
- `app/api/send/route.js` — builds the email from the fixed template, calls Resend's batch send API
- `app/api/respond/route.js` — handles the "I'm interested" button click
- `app/api/webhook/route.js` — receives Resend's open/click/bounce events
- `app/api/stats/route.js` — aggregates stats for the dashboard
- `lib/db.js` — candidate record storage (Supabase)
- `lib/resend.js` — Resend client + batching helpers
- `lib/sign.js` — signs the "interested" links so they can't be guessed/tampered with
- `lib/email-template.js` — the fixed HTML email template
- `supabase-schema.sql` — run once in Supabase's SQL editor to create the table

Storage is [Supabase](https://supabase.com) (free tier, hosted Postgres) — needed because
Vercel's serverless functions don't have a persistent disk, so send results, webhook
events, and interest clicks have to live somewhere outside the function itself.

## How "interested" tracking works

Each candidate gets a unique link embedded in their email (`/api/respond?id=...&sig=...`).
Clicking it hits your own app, marks that candidate "interested" in the database, and shows them
a simple "thanks" page — no reply parsing, no ambiguity. If a candidate hits "Reply"
instead, that goes to the `replyToEmail` address you set per campaign (their real inbox,
not this dashboard).

---

## 1. Get the code running locally

```bash
npm install
cp .env.example .env.local
```

You'll fill in `.env.local` in the steps below. Once it's filled in:

```bash
npm run dev
```

Open http://localhost:3000 and try uploading `sample-candidates.csv` (included in
this repo) to see the flow before sending real emails.

> Note: the webhook (step 3) needs a public URL, so opens/clicks won't show up
> in the dashboard until you deploy to Vercel — sending works locally, tracking
> doesn't.

---

## 2. Resend setup

### 2a. API key
1. Sign up at [resend.com](https://resend.com)
2. **API Keys** → Create API Key → copy it into `.env.local` as `RESEND_API_KEY`

### 2b. Verify a sending domain (ask your DevOps team for this part)
Emails sent from an unverified domain either fail or land in spam. You need to
prove to Gmail/Outlook that you're allowed to send as `@yourdomain.com`.

1. In Resend: **Domains** → **Add Domain**. For a POC, use a subdomain like
   `mail.yourcompany.com` rather than the bare domain — it's a smaller, safer ask.
2. Resend shows you 3–4 DNS records (SPF, DKIM, and optionally DMARC).
3. Send that list to DevOps with something like:

   > "Testing Resend for an email POC — could you add these DNS records to
   > `mail.yourcompany.com`? It's a few TXT/CNAME records, ~5 min."

4. Once DevOps adds them, click **Verify** in Resend (can take a few minutes to
   a few hours to propagate).
5. Set `RESEND_FROM` in `.env.local`, e.g. `Talent Team <jobs@mail.yourcompany.com>`.

**Don't want to wait on DNS?** Resend gives every account a test sender,
`onboarding@resend.dev`, that works immediately but can only send to *your own*
Resend account email. Fine for a first smoke test, not for real candidates.

### 2c. Open/click tracking
1. In **Domains**, open your domain → scroll to **Tracking** → enable **Open
   tracking** and **Click tracking**. (Needs a verified domain — the
   `resend.dev` test sender doesn't support tracking.)

### 2d. Webhook (for the dashboard to receive opens/clicks)
You'll finish this step *after* deploying to Vercel in step 5, since Resend
needs a real public URL to send events to.

---

## 3. Supabase setup (stores candidate/send/open/click/interest data)

1. Sign up at [supabase.com](https://supabase.com) → **New project** (free tier is enough)
2. Once it's created, go to the **SQL Editor** (left sidebar) → **New query**
3. Paste in the contents of `supabase-schema.sql` (included in this repo) → **Run**
   — this creates the one table the app needs (`candidates`)
4. Go to **Project Settings → API**
5. Copy the **Project URL** → `.env.local` as `SUPABASE_URL`
6. Copy the **service_role** key (not the `anon` key — this one has full
   access and must stay server-side only) → `.env.local` as `SUPABASE_SERVICE_ROLE_KEY`
7. Also set `APP_SECRET` to a random string (`openssl rand -hex 32` works) — this signs the
   "I'm interested" links so nobody can guess another candidate's link
8. `APP_URL` should be your Vercel URL once deployed (Step 5) — it's what gets embedded in
   the "I'm interested" button, so it must be a real public URL, not `localhost`

You can browse every row Resend sends you (and every "interested" click) any time in
Supabase's **Table Editor** — handy for debugging without waiting on the dashboard UI.

---

## 4. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: recruiter mailer POC"
```

Create an empty repo on GitHub, then:

```bash
git remote add origin https://github.com/<your-org>/<your-repo>.git
git branch -M main
git push -u origin main
```

`.env.local` is in `.gitignore` — your API keys won't be committed. Good.

---

## 5. Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo
2. Before the first deploy, add these environment variables (**Settings → Environment Variables**):
   - `RESEND_API_KEY`
   - `RESEND_FROM`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `APP_SECRET`
   - `APP_URL` — set this to your Vercel URL once you know it (you can redeploy after adding it)
   - `RESEND_WEBHOOK_SECRET` — leave blank for now, you'll add it next
3. Deploy. You'll get a URL like `https://your-app.vercel.app` — go back and set `APP_URL` to
   this exact value, then redeploy

### Now finish the webhook (back in Resend)
1. In Resend: **Webhooks** → **Add Endpoint**
2. Endpoint URL: `https://your-app.vercel.app/api/webhook`
3. Select events: `email.sent`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained`
4. Save — Resend shows a **signing secret** starting with `whsec_`
5. Copy it into Vercel's env vars as `RESEND_WEBHOOK_SECRET`, then **redeploy**
   (Vercel → Deployments → ⋯ → Redeploy) so the function picks up the new value

---

## 6. Run a real campaign

1. Visit your Vercel URL
2. Fill in job title, company name, location, description, and where replies should go
3. Upload a CSV with columns `name`, `email`
4. Click **Send**
5. Go to **/dashboard** — sent counts appear immediately; opens/clicks/interested appear
   within seconds, as webhook events and button clicks arrive

---

## Notes for a fair Resend vs Netcore comparison

- **Deliverability**: both depend entirely on your domain's DNS setup (SPF/DKIM/DMARC) and sending reputation — not the platform itself. Keep the sending domain and volume identical in both tests.
- **Tracking accuracy**: open tracking works via a tracking pixel, which many corporate mail clients block images by default — expect open rates to look lower than reality on both platforms. Click tracking is more reliable.
- **Rate limits**: Resend's default is 2 requests/sec on most plans; this app batches up to 100 emails per API call to stay well under that even for larger candidate lists.
- **Cost model**: check both platforms' pricing tiers at your expected monthly volume before deciding — per-email cost, not just base features.

## Troubleshooting

- **Dashboard shows nothing after sending**: check Vercel's function logs
  (Vercel dashboard → your project → Logs) for the `/api/webhook` route — a
  bad `RESEND_WEBHOOK_SECRET` will cause silent 400s there.
- **"I'm interested" link says invalid**: `APP_SECRET` was changed after the
  email was sent (links are signed with whatever `APP_SECRET` was at send
  time), or `APP_URL` was wrong/missing when you sent, so the link is broken.
- **Emails not arriving**: check Resend's dashboard → **Emails** tab for the
  delivery status and any bounce/error reason.
- **"Job title, company name, and description are required"**: fill in all
  three fields plus the reply-to email before sending.
