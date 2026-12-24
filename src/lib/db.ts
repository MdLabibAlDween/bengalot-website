import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

const DB_PATH = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "bengalot.db");

declare global {
  var __bengalotDb: DatabaseSync | undefined;
}

function init(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      country TEXT,
      address TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin','finance','staff','client')),
      client_id INTEGER REFERENCES clients(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      phone TEXT,
      service TEXT,
      budget TEXT,
      timeline TEXT,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      source TEXT NOT NULL DEFAULT 'website',
      client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      service TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'planning',
      progress INTEGER NOT NULL DEFAULT 0,
      budget_cents INTEGER NOT NULL DEFAULT 0,
      start_date TEXT,
      due_date TEXT,
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      due_date TEXT,
      done INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number TEXT NOT NULL UNIQUE,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
      issue_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      currency TEXT NOT NULL DEFAULT 'USD',
      tax_rate REAL NOT NULL DEFAULT 0,
      discount_cents INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      description TEXT NOT NULL,
      quantity REAL NOT NULL DEFAULT 1,
      unit_cents INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      amount_cents INTEGER NOT NULL,
      method TEXT NOT NULL,
      reference TEXT,
      paid_at TEXT NOT NULL DEFAULT (date('now'))
    );
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      status TEXT NOT NULL DEFAULT 'open',
      reply TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS gateway_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ref TEXT NOT NULL UNIQUE,
      invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
      gateway TEXT NOT NULL DEFAULT 'ZiniPay',
      gateway_invoice_id TEXT,
      payment_url TEXT,
      amount_cents INTEGER NOT NULL,
      amount_bdt REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT NOT NULL,
      lang TEXT NOT NULL,
      value TEXT NOT NULL,
      updated_by TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (key, lang)
    );
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_email TEXT,
      action TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  // lightweight migrations for databases created by earlier versions
  const addColumn = (table: string, col: string, def: string) => {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
    if (!cols.some((c) => c.name === col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
  };
  addColumn("leads", "preferred_contact", "TEXT NOT NULL DEFAULT 'whatsapp'");
  addColumn("leads", "quote_cents", "INTEGER");
  addColumn("leads", "quote_currency", "TEXT NOT NULL DEFAULT 'USD'");
  addColumn("leads", "quote_note", "TEXT");
  addColumn("leads", "quoted_at", "TEXT");

  // ---- Project pipeline: free demo → choice + price → build → proof video → bill → hosting (no advance payment) ----
  addColumn("projects", "stage", "TEXT NOT NULL DEFAULT 'design'");
  addColumn("projects", "quote_cents", "INTEGER");
  addColumn("projects", "currency", "TEXT NOT NULL DEFAULT 'BDT'");
  addColumn("projects", "advance_percent", "REAL NOT NULL DEFAULT 10");
  addColumn("projects", "proposal_token", "TEXT");
  addColumn("projects", "chosen_design_id", "INTEGER");
  addColumn("projects", "customization", "TEXT");
  addColumn("projects", "decided_at", "TEXT");
  addColumn("projects", "preview_url", "TEXT");
  addColumn("projects", "proof_video_url", "TEXT");
  addColumn("projects", "live_url", "TEXT");
  addColumn("projects", "client_approved_at", "TEXT");
  addColumn("projects", "advance_invoice_id", "INTEGER");
  addColumn("projects", "final_invoice_id", "INTEGER");
  addColumn("invoices", "kind", "TEXT NOT NULL DEFAULT 'other'");
  addColumn("invoices", "subscription_id", "INTEGER");
  addColumn("invoices", "period", "TEXT");
  // Advance payments were removed: projects waiting for one go straight to building and the unpaid advance bill is voided.
  // (Advances already paid stay on record and are deducted from the project's bill.)
  db.exec(`
    UPDATE invoices SET status = 'void' WHERE kind = 'advance' AND status NOT IN ('paid','void') AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.invoice_id = invoices.id);
    UPDATE projects SET stage = 'building', status = 'in_progress' WHERE stage = 'advance';
  `);
  // support tickets as conversations
  addColumn("tickets", "category", "TEXT NOT NULL DEFAULT 'question'");
  addColumn("tickets", "project_id", "INTEGER");
  addColumn("tickets", "updated_at", "TEXT");
  addColumn("tickets", "last_reply_by", "TEXT NOT NULL DEFAULT 'client'");
  db.exec(`
    CREATE TABLE IF NOT EXISTS ticket_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
      author_type TEXT NOT NULL CHECK (author_type IN ('client','staff')),
      author_name TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket ON ticket_messages(ticket_id, id);
  `);
  // move old one-message tickets (message + single reply) into the conversation table, once
  const legacy = db.prepare("SELECT t.id, t.message, t.reply, t.created_at, c.contact_name FROM tickets t JOIN clients c ON c.id = t.client_id WHERE NOT EXISTS (SELECT 1 FROM ticket_messages m WHERE m.ticket_id = t.id)").all() as { id: number; message: string; reply: string | null; created_at: string; contact_name: string }[];
  for (const t of legacy) {
    db.prepare("INSERT INTO ticket_messages (ticket_id, author_type, author_name, body, created_at) VALUES (?,?,?,?,?)").run(t.id, "client", t.contact_name, t.message, t.created_at);
    if (t.reply) db.prepare("INSERT INTO ticket_messages (ticket_id, author_type, author_name, body) VALUES (?,?,?,?)").run(t.id, "staff", "Bengalot team", t.reply);
    db.prepare("UPDATE tickets SET updated_at = COALESCE(updated_at, created_at), last_reply_by = ? WHERE id = ?").run(t.reply ? "staff" : "client", t.id);
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS project_designs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('image','pdf','link')),
      file_path TEXT,
      mime TEXT,
      url TEXT,
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'BDT',
      percent REAL,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','cancelled')),
      start_date TEXT NOT NULL,
      next_bill_date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      secret INTEGER NOT NULL DEFAULT 0,
      updated_by TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS email_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dedupe_key TEXT UNIQUE,
      to_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL,
      error TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_invoices_sub_period ON invoices(subscription_id, period) WHERE subscription_id IS NOT NULL;
  `);

  // samples library + private links sent to customers on WhatsApp (no client/project needed)
  db.exec(`
    CREATE TABLE IF NOT EXISTS samples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      service TEXT,
      kind TEXT NOT NULL CHECK (kind IN ('image','pdf','link')),
      file_path TEXT,
      mime TEXT,
      url TEXT,
      note TEXT,
      archived INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sample_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT,
      project TEXT,
      message TEXT,
      lang TEXT NOT NULL DEFAULT 'bn',
      chosen_id INTEGER,
      wants_none INTEGER NOT NULL DEFAULT 0,
      add_text TEXT,
      remove_text TEXT,
      decided_at TEXT,
      seen INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS sample_link_items (
      link_id INTEGER NOT NULL REFERENCES sample_links(id) ON DELETE CASCADE,
      sample_id INTEGER NOT NULL REFERENCES samples(id) ON DELETE CASCADE,
      sort INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (link_id, sample_id)
    );
  `);
  // newsletter subscribers (separate from leads)
  db.exec(`
    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      lang TEXT NOT NULL DEFAULT 'en',
      token TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','unsubscribed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      unsubscribed_at TEXT
    );
  `);
  // move newsletter sign-ups that older versions stored as leads
  const oldSubs = db.prepare("SELECT id, email, created_at FROM leads WHERE source = 'newsletter'").all() as { id: number; email: string; created_at: string }[];
  for (const l of oldSubs) {
    db.prepare("INSERT OR IGNORE INTO subscribers (email, token, created_at) VALUES (?,?,?)").run(l.email.trim().toLowerCase(), randomBytes(18).toString("base64url"), l.created_at);
    db.prepare("DELETE FROM leads WHERE id = ?").run(l.id);
  }

  const count = db.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  // A new database starts empty (just the admin account). Set SEED_DEMO=true to fill it with demo clients instead.
  if (count.n === 0 && /^(1|true|yes)$/i.test(process.env.SEED_DEMO ?? "")) seedDemo(db);
  ensureEnvAdmin(db);
  ensureSomeAdmin(db);
  return db;
}

/** Last resort for a brand-new database with no SEED_ADMIN_* set: a local-only default admin. */
function ensureSomeAdmin(db: DatabaseSync) {
  const admins = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").get() as { n: number };
  if (admins.n > 0) return;
  if (process.env.NODE_ENV === "production") {
    console.error("[auth] No admin account exists. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD and restart.");
    return;
  }
  db.prepare("INSERT INTO users (name, email, password_hash, role, client_id) VALUES (?,?,?,?,NULL)").run("Bengalot Admin", "admin@bengalot.dev", bcrypt.hashSync("ChangeMe!2026", 10), "admin");
  console.warn("[auth] No SEED_ADMIN_* set — created the local default admin admin@bengalot.dev (development only).");
}

/**
 * Keeps the admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD able to sign in, even on an
 * existing database: creates the account if it is missing and resets its password when the
 * env value changed. (The env file is the source of truth for this one account.)
 */
function ensureEnvAdmin(db: DatabaseSync) {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const pass = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !pass) return;
  const user = db.prepare("SELECT id, role, password_hash FROM users WHERE lower(email) = ?").get(email) as
    | { id: number; role: string; password_hash: string }
    | undefined;
  if (!user) {
    db.prepare("INSERT INTO users (name, email, password_hash, role, client_id) VALUES (?,?,?,?,NULL)").run("Bengalot Admin", email, bcrypt.hashSync(pass, 10), "admin");
    console.log(`[auth] Created admin account ${email} from SEED_ADMIN_EMAIL`);
    return;
  }
  if (user.role === "client") {
    console.warn(`[auth] SEED_ADMIN_EMAIL ${email} belongs to a client portal account — not changing it. Use a different email for the admin.`);
    return;
  }
  if (!bcrypt.compareSync(pass, user.password_hash)) {
    db.prepare("UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?").run(bcrypt.hashSync(pass, 10), user.id);
    console.log(`[auth] Updated the password of admin ${email} from SEED_ADMIN_PASSWORD`);
  }
}

/** Demo data (only with SEED_DEMO=true): sample clients, projects, invoices and a demo client login. */
function seedDemo(db: DatabaseSync) {
  const clientPass = process.env.SEED_CLIENT_PASSWORD ?? "ClientDemo!2026";
  const hash = (p: string) => bcrypt.hashSync(p, 10);

  db.exec("BEGIN");
  try {
    const addClient = db.prepare(
      "INSERT INTO clients (company, contact_name, email, phone, country, address) VALUES (?,?,?,?,?,?)",
    );
    const c1 = Number(addClient.run("Northwind Labs", "Sarah Khan", "client@northwind.dev", "+1 555 0101", "United States", "500 Market St, San Francisco, CA").lastInsertRowid);
    const c2 = Number(addClient.run("Pixel Guild", "Rafi Ahmed", "ops@pixelguild.dev", "+880 1700 000000", "Bangladesh", "Gulshan 2, Dhaka").lastInsertRowid);
    const c3 = Number(addClient.run("Fresh Basket", "Emma Lee", "emma@freshbasket.dev", "+44 20 7946 0000", "United Kingdom", "221 King's Rd, London").lastInsertRowid);

    const addUser = db.prepare("INSERT INTO users (name, email, password_hash, role, client_id) VALUES (?,?,?,?,?)");
    addUser.run("Sarah Khan", "client@northwind.dev", hash(clientPass), "client", c1);

    const addProject = db.prepare(
      "INSERT INTO projects (client_id, name, service, status, progress, budget_cents, start_date, due_date, description) VALUES (?,?,?,?,?,?,?,?,?)",
    );
    const p1 = Number(addProject.run(c1, "Northwind SaaS Dashboard", "saas", "in_progress", 65, 120000000, "2026-10-01", "2027-01-15", "Multi-tenant analytics dashboard with Stripe billing.").lastInsertRowid);
    const p2 = Number(addProject.run(c2, "Guild Discord Bot", "discord-bots", "review", 90, 8500000, "2026-11-01", "2026-12-10", "Moderation, tickets and economy bot with web dashboard.").lastInsertRowid);
    const p3 = Number(addProject.run(c3, "Fresh Basket Mobile App", "mobile-apps", "planning", 10, 95000000, "2026-12-01", "2027-03-30", "Grocery ordering app for iOS and Android.").lastInsertRowid);
    addProject.run(c1, "Northwind Marketing Site", "websites", "completed", 100, 25000000, "2026-08-01", "2026-09-10", "Corporate website with CMS.");

    const addMs = db.prepare("INSERT INTO milestones (project_id, title, due_date, done) VALUES (?,?,?,?)");
    [["Discovery & wireframes", "2026-10-10", 1], ["UI design approved", "2026-10-25", 1], ["Core dashboard build", "2026-11-30", 1], ["Billing & teams", "2026-12-20", 0], ["QA & launch", "2027-01-15", 0]].forEach(
      ([t, d, done]) => addMs.run(p1, t as string, d as string, done as number),
    );
    [["Bot commands", "2026-11-15", 1], ["Web dashboard", "2026-12-01", 1], ["Deploy & handover", "2026-12-10", 0]].forEach(
      ([t, d, done]) => addMs.run(p2, t as string, d as string, done as number),
    );
    addMs.run(p3, "Discovery workshop", "2026-12-10", 0);

    const addInv = db.prepare(
      "INSERT INTO invoices (number, client_id, project_id, issue_date, due_date, status, currency, tax_rate, discount_cents, notes) VALUES (?,?,?,?,?,?,?,?,?,?)",
    );
    const addItem = db.prepare("INSERT INTO invoice_items (invoice_id, description, quantity, unit_cents) VALUES (?,?,?,?)");
    const addPay = db.prepare("INSERT INTO payments (invoice_id, amount_cents, method, reference, paid_at) VALUES (?,?,?,?,?)");

    const i1 = Number(addInv.run("BSA-2026-0001", c1, p1, "2026-10-01", "2026-10-15", "paid", "BDT", 0, 0, "50% project deposit").lastInsertRowid);
    addItem.run(i1, "SaaS Dashboard — 50% deposit", 1, 60000000);
    addPay.run(i1, 60000000, "ZiniPay · bKash", "ZP-DEMO-001", "2026-10-06");

    const i2 = Number(addInv.run("BSA-2026-0002", c2, p2, "2026-11-01", "2026-11-15", "partial", "BDT", 0, 0, null).lastInsertRowid);
    addItem.run(i2, "Discord bot development", 1, 7000000);
    addItem.run(i2, "Web dashboard for bot", 1, 1500000);
    addPay.run(i2, 4000000, "ZiniPay · Nagad", "ZP-DEMO-002", "2026-11-05");

    const i3 = Number(addInv.run("BSA-2026-0003", c1, p1, "2026-11-20", "2026-12-04", "sent", "BDT", 0, 0, "Milestone 3 — core dashboard").lastInsertRowid);
    addItem.run(i3, "Milestone: Core dashboard build", 1, 30000000);
    addItem.run(i3, "Additional API integration (hours)", 12, 450000);

    const i4 = Number(addInv.run("BSA-2026-0004", c3, p3, "2026-11-28", "2026-12-12", "draft", "BDT", 5, 0, null).lastInsertRowid);
    addItem.run(i4, "Mobile app — discovery & design deposit", 1, 28500000);

    const i5 = Number(addInv.run("BSA-2026-0005", c1, null, "2026-11-01", "2026-11-10", "sent", "BDT", 0, 0, "Monthly care plan").lastInsertRowid);
    addItem.run(i5, "Maintenance & hosting — November", 1, 990000);

    const addLead = db.prepare(
      "INSERT INTO leads (name, email, company, service, budget, timeline, message, status, source, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
    );
    addLead.run("Daniel Ortiz", "daniel@orbitpay.dev", "OrbitPay", "saas", "$10k – $25k", "2–3 months", "We need an MVP for a payments reconciliation SaaS.", "new", "website", "2026-11-30 09:12:00");
    addLead.run("Mina Rahman", "mina@chaishop.dev", "Chai Shop", "telegram-bots", "$500 – $2k", "2 weeks", "Telegram bot to take orders and payments.", "contacted", "website", "2026-11-27 14:40:00");
    addLead.run("Tom Becker", "tom@lumen.dev", "Lumen GmbH", "linux-apps", "$2k – $5k", "1 month", "Cross-distro Linux desktop client for our VPN.", "proposal", "referral", "2026-11-22 11:05:00");
    addLead.run("Aisha Noor", "aisha@stylehub.dev", "StyleHub", "ecommerce", "$5k – $10k", "6 weeks", "Shopify store migration with custom theme.", "won", "linkedin", "2026-11-10 16:20:00");

    const addTicket = db.prepare("INSERT INTO tickets (client_id, subject, message, priority, status) VALUES (?,?,?,?,?)");
    addTicket.run(c1, "Staging login issue", "Our team cannot log in to the staging dashboard since this morning.", "high", "open");
    addTicket.run(c2, "Add /leaderboard command", "Could we add a weekly leaderboard command?", "normal", "in_progress");

    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export function getDb(): DatabaseSync {
  if (!globalThis.__bengalotDb) globalThis.__bengalotDb = init();
  return globalThis.__bengalotDb;
}

type Param = string | number | null;

// node:sqlite returns null-prototype rows; copy them into plain objects so they
// can be passed to Client Components.
export function all<T>(sql: string, ...params: Param[]): T[] {
  return getDb().prepare(sql).all(...params).map((r) => ({ ...r })) as T[];
}
export function get<T>(sql: string, ...params: Param[]): T | undefined {
  const r = getDb().prepare(sql).get(...params);
  return (r ? { ...r } : undefined) as T | undefined;
}
export function run(sql: string, ...params: Param[]) {
  return getDb().prepare(sql).run(...params);
}
export function tx<T>(fn: () => T): T {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const r = fn();
    db.exec("COMMIT");
    return r;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
