# Bengalot Website — How It Works

This guide explains how clients and staff use the platform, how to edit website text, what ZiniPay does, and what to finish before going live.

---

> 🇧🇩 **বাংলায় ধাপে ধাপে গাইড:** [WORKFLOW-BN.md](WORKFLOW-BN.md) — a client messages you on WhatsApp, what do you do next?

## 1. Client workflow (what your customer experiences)

| Step | What the client does | What happens in the system |
| --- | --- | --- |
| 1. Discover | Visits the site (English or বাংলা), sees plans from ৳15,000 (each service has its own prices), tries the estimator on /pricing | Nothing stored yet |
| 2. Ask | Taps **Get a quote on WhatsApp** or fills the brief on /contact | WhatsApp opens with a pre-filled message; the form also creates a **lead** |
| 3. Free designs | Opens the private proposal link you send, picks a design and writes the changes they want | Project moves to *Client's choice*; you get an email |
| 4. Build | Nothing to pay. Agrees the price on WhatsApp and follows progress in the portal (**/login**) | You press **Save & start building**; the client gets an email |
| 5. Proof video | Watches the tutorial video that shows the finished software working (and can try the live link if you add one) | Emailed automatically; you can also send it on WhatsApp |
| 6. Continue to payment | Presses **I've watched it, continue to payment** in the portal | The bill (full price) is created and emailed |
| 7. Pay | Pays the bill (bKash / Nagad / Rocket / card via ZiniPay) | Project → *Delivered* |
| 8. Optional hosting | Monthly plan: ৳500 / ৳800 / ৳1,000 (Basic / Medium / Large project) | Monthly invoices + renewal / "site may go offline" reminder emails |

Clients outside Bangladesh pay by international bank transfer (email support@bengalot.com); you record the payment in the admin.

---

## 2. Staff workflow (your agency team)

Staff sign in at **/admin** (login page `/admin/login`). Clients use a separate login at **/login**.

| Step | Where | What to do |
| --- | --- | --- |
| 1. Create client + project | **Leads → Convert** (form enquiries) or **Clients → New client** then **Projects → New project** (WhatsApp-only enquiries) | Opens the project pipeline page |
| Quick samples (no client or project needed) | **Send samples** | Upload PDFs / images / demo links once → tick the ones to send → enter the customer's name and WhatsApp number → **Create link** → **Send on WhatsApp**. Their choice and what they want added or left out appear on the same page (and by email) |
| 2. Free designs | Project → **Step 1** | Upload images / PDFs or demo links → **Create private proposal link** → send it on WhatsApp |
| 3. Client's choice | **Step 2** | Filled in automatically when the client picks; or record it yourself → **Save choice** |
| 4. Price + start | **Step 3** | Enter the agreed price → **Save & start building**. No advance payment |
| 5. Portal login | **Clients → (client) → Portal access** | **Create portal login** → **Send login on WhatsApp** (password shown once; **Reset password** later) |
| 6. Payment | Automatic with ZiniPay | Cash / bKash to you / bank: open the invoice → **Record payment** |
| 7. Proof video | **Step 4** | Paste the tutorial video link (and a live link if you have one) → **Send video to client** → **Send video on WhatsApp** |
| 8. Bill | **Step 5** | Created when the client continues to payment (or **Send bill**, available only after the video). Add the **Live URL** after launch |
| 9. Hosting (optional) | **Step 6** | Pick Basic / Medium / Large → **Start monthly plan**. Manage all plans in **Monthly plans** |
| 10. Prices & text | **Site content → Prices (all services)** and other groups | Edit in English + Bangla; saves go live immediately |

**Roles**

| Area | Admin | Finance | Staff |
| --- | --- | --- | --- |
| Leads, clients, projects | ✓ | view | ✓ |
| Quotes | ✓ | ✓ | ✓ |
| Invoices & payments | ✓ | ✓ | — |
| Support tickets | ✓ | — | ✓ |
| Site content | ✓ | — | ✓ |
| Team & access | ✓ | — | — |

---

## 3. Editing website text from the admin panel

**Admin → Site content**

1. Pick a section on the left (e.g. *Homepage*, *Service · Discord Bots*, *Contact & settings*) or use **Search all text**.
2. Each field has an **English** box and a **বাংলা (Bangla)** box side by side.
3. Change the text and press **Save changes** — the live site updates immediately.
4. Edited fields show an **edited** badge; **reset** restores the original text.
5. Boxes marked *one item per line* are lists (features, package items…): put each item on its own line.
6. Leave a Bangla box empty to show the English text on the Bangla site.
7. **View on site ↗** opens the page where that text appears.

**Contact & settings** holds the values used everywhere on the site, the invoice PDF and the SEO data:

- `whatsapp` — your WhatsApp number in international format, digits only (e.g. `8801712345678`). **Every WhatsApp button uses this.**
- `email`, `phone`, `address`, `hours`, `rating`, `ratingCount`.

**SEO (title & description)** controls the Google title, description and keywords for each language.

Not editable from the panel (need a developer): page layout/design, adding new services, images/logo files, prices inside the cost estimator's formula.

---

## 4. What ZiniPay does (and why it's here)

ZiniPay is the **payment gateway** — the service that actually moves money from your client to you.

- Your website **never touches card or mobile-wallet details**. When a client clicks *Pay*, the site asks ZiniPay to create a payment, and the client is sent to **ZiniPay's secure checkout page**.
- On that page the client pays with **bKash, Nagad, Rocket, Upay or a card**. ZiniPay collects the money and settles it to your account.
- When the client comes back, the site asks ZiniPay "was this really paid?" (server-to-server **verify**). Only a `COMPLETED` answer marks the invoice paid — a fake return link cannot mark an invoice paid.
- ZiniPay can also notify the site in the background (webhook) if the client closes the browser before returning; the site re-checks with ZiniPay before recording anything.
- Each payment is recorded once, with ZiniPay's transaction ID and method (e.g. `ZiniPay · bKash`), so finance can reconcile.

**Without ZiniPay** you would need separate merchant accounts and integrations for bKash, Nagad, Rocket and cards, or collect money manually and mark invoices paid by hand.

ZiniPay charges in **BDT**. Invoices in USD/EUR/GBP are converted using the rates in `.env` (`ZINIPAY_RATE_USD`, etc.) and the client sees the taka amount before paying.

---

## 5. Go live (short guide)

1. **Server**: a VPS (or Coolify) with **Node.js 22.13+** and a **persistent disk** mounted at `/data` (database + uploaded design files live there).
2. **Upload** the `website` folder (without `node_modules`, `.next`, `data`).
3. **Env file**: copy `.env.example` → `.env.production` and fill in at least `SITE_URL`, `SESSION_SECRET`, `SETTINGS_KEY`, `CRON_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`. Put values containing `#` or `$` in single quotes (`SEED_ADMIN_PASSWORD='abc#123'`). Add `DATABASE_PATH=/data/bengalot.db` only if your host wipes the project folder on redeploy (point it at a persistent volume).
4. **Build & start**:
   ```bash
   npm ci
   npm run build
   npm start            # port 3000 — put Cloudflare / Nginx / Coolify proxy with HTTPS in front
   ```
5. **First login**: open `https://yourdomain.com/admin` with your `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`. A new database starts empty — just your admin account. Changing these two values and restarting also updates that admin's login.
6. **Admin → Integrations**: enter Purelymail SMTP (press **Send test email**), ZiniPay API key, Tawk.to IDs.
7. **Admin → Site content → Contact & settings**: WhatsApp number, info / support emails, phone, address. Replace placeholder prices, stats, reviews.
8. **Daily job**: schedule `GET https://yourdomain.com/api/cron?key=CRON_SECRET` once a day (Coolify scheduled task or cron-job.org). It bills monthly plans and sends renewal / overdue emails. (It also runs automatically on site traffic at most once an hour.)
9. **ZiniPay**: make one small real payment end-to-end and check Admin → Payments.
10. **Google**: add the site to Search Console and submit `https://yourdomain.com/sitemap.xml`. Back up `/data` daily.

The "N" badge you may see while developing is the Next.js dev indicator — it never appears in production.

## 6. Production checklist (details)

### Must do before launch
- [ ] **Hosting**: deploy the `website` folder to a Node.js server (VPS / Coolify / Docker). It needs **Node 22.13+** and a **persistent disk** for the `data/` database folder. (Serverless hosts like Vercel won't keep the SQLite file — use a VPS, or move to PostgreSQL.)
- [ ] **Domain + HTTPS** (e.g. via Cloudflare), then set `SITE_URL=https://yourdomain.com` (used for SEO, sitemap, payment return links).
- [ ] **Secrets**: set a long random `SESSION_SECRET`.
- [ ] **Fresh database**: don't copy your local `data/` folder to the server. The server creates an empty database on first start with only your admin (`SEED_DEMO=true` would add demo data — leave it unset).
- [ ] **ZiniPay**: add `ZINIPAY_API_KEY` (ZiniPay dashboard → Brands → API key) and make **one small real payment** end-to-end. Check the payment shows in Admin → Payments.
- [ ] **WhatsApp number**: Admin → Site content → Contact & settings → `whatsapp`.
- [ ] **Real content**: replace placeholder stats, case studies, reviews, team roles, prices (Admin → Site content).
- [ ] **Legal pages**: have Privacy / Terms / Refund reviewed (Site content → Legal pages).
- [ ] **Team photo** (optional): put it at `website/public/images/team.jpg`.

### SEO (already built in)
- Separate English (`/`) and Bangla (`/bn/...`) URLs with `hreflang` links and canonical tags
- Page titles & descriptions per page and per language (editable)
- `sitemap.xml` (both languages) and `robots.txt` (admin/portal/API blocked)
- Structured data for Google: Organization (ProfessionalService), Service + price on each service page, FAQ, Breadcrumbs
- Social share image (`/opengraph-image`), favicon, Apple icon, web manifest
- Security headers (HSTS in production, nosniff, frame protection)

### Right after launch
- [ ] Add the site to **Google Search Console** and submit `https://yourdomain.com/sitemap.xml`
- [ ] Create a **Google Business Profile** for local search (Dhaka)
- [ ] Add privacy-friendly analytics (Plausible / Umami) if you want traffic stats
- [ ] Set up **daily backups** of `data/bengalot.db`
- [ ] Add **uptime monitoring** (Uptime Kuma / Better Stack)
- [ ] Write real blog posts (the blog page currently shows "Coming soon")

### Not built yet (future)
- Automatic email notifications (new lead, invoice sent, payment receipt) — currently WhatsApp + in-app only
- Recurring invoices / automatic overdue reminders
- File sharing and chat inside the client portal
- Quotes with e-signature, expenses, time tracking
