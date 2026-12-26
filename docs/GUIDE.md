# Bengalot Website — How It Works

This guide explains how clients and staff use the platform, how to edit website text, what ZiniPay does, and what to finish before going live.

---

> 🇧🇩 **বাংলায় ধাপে ধাপে গাইড:** [WORKFLOW-BN.md](WORKFLOW-BN.md) — a client messages you on WhatsApp, what do you do next?

## 1. How it works now

Everything up to delivery happens on **WhatsApp**, outside the system: samples, demo choice, price, build, tutorial video and the project payment. The admin panel and client login are only for **support after delivery**, for clients on a **paid** hosting + maintenance plan.

| Step | Where | What to do |
| --- | --- | --- |
| 1. Add the client | **Clients → New client** | They get a client ID such as `BSA-C0001` |
| 2. Start the plan | Client page → **Hosting + maintenance plan** | Pick Basic / Medium / Large (৳1,000 / ৳1,500 / ৳2,000) → **Start plan & create first bill** |
| 3. Record the first payment | Same page → **Record payment** | The login stays locked until the first month is paid |
| 4. Give the login | Same page → **Client login** | **Create login** → **Send login on WhatsApp** (password shown once; **Reset password** later) |
| 5. Support | **Support** | Tickets from clients; replies are emailed to them |
| 6. Monthly billing | Automatic | Bills and reminders are emailed; clients pay in their portal with ZiniPay. Change, pause or cancel in **Monthly plans** |
| Prices & text | **Site content** | Edit in English + Bangla; saves go live immediately |

The client signs in at **/login** with their client ID or email, and sees support tickets, their plan, invoices and profile. Cancelling a plan does not remove the login; use **Remove** on the client page.

**Website enquiries:** the contact form emails the staff inbox with a WhatsApp reply link. If that email could not be sent, the enquiry appears on the **Dashboard**.

**Switched-off sections:** Send samples, Leads, Projects, Payments and Subscribers are hidden, not deleted. Their data is kept. Remove a name from the list in `src/lib/admin-sections.ts` to bring it back.

Clients outside Bangladesh pay by international bank transfer (email support@bengalot.com); you record the payment in the admin.

---

## 2. Staff roles

Staff sign in at **/admin** (login page `/admin/login`).

| Area | Admin | Finance | Staff |
| --- | --- | --- | --- |
| Clients | ✓ | view | ✓ |
| Create client logins | ✓ | — | — |
| Support tickets | ✓ | — | ✓ |
| Monthly plans & invoices | ✓ | ✓ | — |
| Site content | ✓ | — | ✓ |
| Integrations, team & access | ✓ | — | — |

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

### SaaS products and the ad link

The site sells two things: **SaaS Products** (`/products`, first product Bengalot Digikit at `/products/digikit`) and **Software Building** (`/services`). The Digikit page is only a website page; the app itself is a separate project. Its texts are in Site content -> SaaS products & Digikit.

Short links for ads and posts that open WhatsApp by themselves:

- `/bn/chat`: Bangla, general enquiry
- `/bn/chat?for=digikit`: Bangla, Digikit enquiry
- `/chat` and `/chat?for=digikit`: English

The starting messages are in Site content -> WhatsApp messages & ad link.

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
