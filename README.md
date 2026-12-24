# Bengalot Software Agency — Website, Client Portal & Admin Panel

One Next.js 16 app with three parts:

| Area | URL | Who |
| --- | --- | --- |
| Marketing website (English + বাংলা) | `/` and `/bn/...` | Everyone |
| Client portal | `/portal` | Clients on a paid hosting + maintenance plan: support tickets, plan, invoices, ZiniPay payments |
| Admin panel | `/admin` | Staff: support tickets, clients, monthly plans, invoices, **site content editor**, integrations, team & audit log (samples, leads, projects and more are switched off in `src/lib/admin-sections.ts`) |

📘 **Workflows, content editing, ZiniPay and the go-live checklist:** see [docs/GUIDE.md](docs/GUIDE.md).

## Run it

```bash
npm install
cp .env.example .env.local   # then edit the values
npm run dev                  # http://localhost:3000
```

Requires **Node.js 22.13+** (uses the built-in `node:sqlite`). On first start an empty database is created in `data/` with one admin from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` (sign in at `/admin`). Set `SEED_DEMO=true` to fill a new database with demo data instead. To start fresh, stop the server and delete `data/`.

## Key features

- **Bilingual site** — `/` English, `/bn` Bangla, language switch in the navbar, Hind Siliguri font for Bangla.
- **Site content editor** — every public text (both languages) plus WhatsApp number, email, phone and SEO text, editable at Admin → Site content.
- **WhatsApp-first quotes** — floating WhatsApp button, pre-filled messages on every CTA, brief form hand-off, quote logging and "send on WhatsApp" for staff.
- **ZiniPay payments** — hosted checkout (bKash, Nagad, Rocket, cards), server-side verification, webhook, test mode when no key is set.
- **Invoicing** — `BSA-YYYY-0001` numbers, catalogue, tax, discount, multi-currency, invoices from quotes, partial payments, overdue ageing, printable PDF.
- **Design** — dark/light theme switch, floating capsule navbar, premium custom cursor (visitors can switch it off), product mockups drawn in code.
- **SEO** — hreflang, canonical URLs, per-page metadata, sitemap, robots, JSON-LD (organization, services, FAQ, breadcrumbs), OG image, manifest.

## Brand files

`public/brand/wordmark.svg` (light lettering), `public/brand/wordmark-dark.svg` (dark lettering, used on light theme and invoices), `public/brand/mark.svg` and `src/app/icon.svg` (favicon).
