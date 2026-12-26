export type Service = {
  slug: string;
  name: string;
  short: string;
  tagline: string;
  icon: string;
  tags: string[];
  from: string;
  stack: string[];
  features: string[];
  deliverables: string[];
  accent: string; // tailwind gradient classes
  packages: { name: string; price: string; desc: string; features: string[]; featured?: boolean }[];
  faqs: { q: string; a: string }[];
};

const commonFaq = [
  { q: "Do you sign an NDA?", a: "Yes. Every project starts with an NDA and a clear statement of work, so your idea and code stay yours." },
  { q: "Who owns the source code?", a: "You do. Full source code, credentials and documentation are handed over at launch." },
  { q: "What happens after launch?", a: "Every project includes 30 days of free support. After that you can move to a monthly care plan or call us when you need us." },
];

export const services: Service[] = [
  {
    slug: "websites",
    name: "Website Development",
    short: "Websites",
    tagline: "Fast, beautiful websites that turn visitors into customers.",
    icon: "Globe",
    tags: ["Next.js", "CMS", "SEO"],
    from: "৳15,000",
    stack: ["Next.js", "Astro", "WordPress", "Tailwind CSS", "Sanity", "Vercel"],
    features: ["Custom design, no templates", "Lightning-fast load times (95+ Lighthouse)", "Editable CMS for your team", "Technical SEO built in", "Analytics and conversion tracking", "Fully responsive on every device"],
    deliverables: ["Figma designs", "Production website", "CMS access", "SEO setup", "Training video"],
    accent: "from-violet-500 to-indigo-500",
    packages: [
      { name: "Essential", price: "৳15,000", desc: "A clean, simple website for a new or small business", features: ["Custom design", "Mobile-friendly", "Contact & WhatsApp buttons", "Basic SEO"] },
      { name: "Business", price: "৳20,000", desc: "A business website with content you can edit yourself", features: ["Everything in Essential", "Easy CMS & blog", "Analytics", "Speed & SEO tuning"], featured: true },
      { name: "Advanced", price: "৳26,000", desc: "Complex sites with custom features and integrations", features: ["Everything in Business", "Custom features & logic", "Animations & interactions", "Integrations & multilingual"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "mobile-apps",
    name: "Mobile App Development",
    short: "Mobile Apps",
    tagline: "Native-quality iOS and Android apps from a single codebase.",
    icon: "Smartphone",
    tags: ["iOS", "Android", "Flutter"],
    from: "৳20,000",
    stack: ["Flutter", "React Native", "Expo", "Firebase", "Supabase", "Swift / Kotlin"],
    features: ["iOS and Android from one codebase", "Smooth 60fps animations", "Push notifications & deep links", "In-app payments & subscriptions", "Offline support", "App Store & Play Store submission"],
    deliverables: ["UX flows & UI kit", "iOS + Android apps", "Admin backend", "Store listings", "Source code"],
    accent: "from-sky-500 to-cyan-400",
    packages: [
      { name: "Essential", price: "৳20,000", desc: "A focused app with the core features you need", features: ["Android & iOS", "Login & profiles", "Clean, simple UI", "Store submission"] },
      { name: "Business", price: "৳25,000", desc: "A full product app for your business", features: ["Everything in Essential", "Payments", "Admin panel", "Push notifications"], featured: true },
      { name: "Advanced", price: "৳30,000", desc: "Complex apps with real-time and custom logic", features: ["Everything in Business", "Real-time features", "Offline sync", "Custom integrations"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "saas",
    name: "Custom SaaS Development",
    short: "Custom SaaS",
    tagline: "From idea to paying customers — multi-tenant SaaS done right.",
    icon: "Layers",
    tags: ["MVP", "Billing", "Multi-tenant"],
    from: "৳22,000",
    stack: ["Next.js", "Node.js", "PostgreSQL", "Stripe", "Redis", "Docker"],
    features: ["Multi-tenant architecture", "Subscription billing with Stripe", "Team roles and permissions", "Admin & analytics dashboard", "Secure auth with SSO & 2FA", "Scalable cloud infrastructure"],
    deliverables: ["Product spec", "Web app + API", "Billing setup", "Admin dashboard", "CI/CD pipeline"],
    accent: "from-fuchsia-500 to-violet-500",
    packages: [
      { name: "Essential", price: "৳22,000", desc: "Launch your idea with the core workflow", features: ["Core workflow", "Login & accounts", "Admin panel", "Deployment"] },
      { name: "Business", price: "৳26,000", desc: "A market-ready SaaS product", features: ["Everything in Essential", "Subscriptions & billing", "Teams & roles", "Analytics"], featured: true },
      { name: "Advanced", price: "৳30,000", desc: "A large platform with advanced requirements", features: ["Everything in Business", "Integrations & API", "Security & audit logs", "Built to scale"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "linux-apps",
    name: "Linux Application Development",
    short: "Linux Apps",
    tagline: "Native Linux desktop apps, CLI tools and system utilities.",
    icon: "Terminal",
    tags: ["GTK / Qt", "CLI", "Flatpak"],
    from: "৳17,000",
    stack: ["Rust", "Go", "Python", "GTK4", "Qt 6", "Tauri"],
    features: ["Native desktop apps (GTK / Qt)", "Powerful CLI tools & daemons", "System utilities & services", "Packaging: deb, rpm, AppImage, Flatpak, Snap", "Works across Ubuntu, Fedora, Arch, Debian", "Auto-update & crash reporting"],
    deliverables: ["App source code", "Packages for major distros", "Install docs", "CI build pipeline"],
    accent: "from-amber-500 to-orange-500",
    packages: [
      { name: "Essential", price: "৳17,000", desc: "A CLI tool or small utility", features: ["Fast native build", "Docs & help", "deb / rpm packages", "Install guide"] },
      { name: "Business", price: "৳22,000", desc: "A full desktop application for Linux", features: ["Everything in Essential", "GTK or Qt interface", "Flatpak & AppImage", "Settings & updates"], featured: true },
      { name: "Advanced", price: "৳28,000", desc: "System software and services", features: ["Everything in Business", "systemd services", "Low-level work", "Security review"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "discord-bots",
    name: "Discord Bot Development",
    short: "Discord Bots",
    tagline: "Custom Discord bots that automate, moderate and engage.",
    icon: "Bot",
    tags: ["Slash commands", "Moderation", "Dashboard"],
    from: "৳15,000",
    stack: ["discord.js", "discord.py", "Node.js", "PostgreSQL", "Redis", "Docker"],
    features: ["Slash commands & buttons", "Auto-moderation & logging", "Ticket & support systems", "Economy, levels & leaderboards", "Web dashboard for server admins", "Built to run 24/7"],
    deliverables: ["Bot source code", "Hosting setup", "Admin dashboard (optional)", "Command docs"],
    accent: "from-indigo-500 to-blue-500",
    packages: [
      { name: "Essential", price: "৳15,000", desc: "A bot with the commands your server needs", features: ["Slash commands", "Embeds & buttons", "Auto replies", "Setup help"] },
      { name: "Business", price: "৳18,000", desc: "A full community bot", features: ["Everything in Essential", "Moderation & logs", "Tickets", "Database"], featured: true },
      { name: "Advanced", price: "৳24,000", desc: "A bot with a web dashboard and premium features", features: ["Everything in Business", "Web dashboard", "Premium & payments", "Built for big servers"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "telegram-bots",
    name: "Telegram Bot Development",
    short: "Telegram Bots",
    tagline: "Telegram bots and Mini Apps for sales, support and automation.",
    icon: "Send",
    tags: ["Mini Apps", "Payments", "Automation"],
    from: "৳15,000",
    stack: ["Telegraf", "aiogram", "grammY", "Telegram Mini Apps", "Node.js", "Python"],
    features: ["Order & shop bots with payments", "Customer support & FAQ bots", "Channel & group automation", "Telegram Mini Apps (web apps)", "Notifications & alerts", "CRM & Google Sheets integration"],
    deliverables: ["Bot source code", "Admin panel", "Hosting setup", "User guide"],
    accent: "from-sky-400 to-blue-500",
    packages: [
      { name: "Essential", price: "৳15,000", desc: "A simple automation bot", features: ["Menus & commands", "Auto replies", "Notifications", "Setup help"] },
      { name: "Business", price: "৳19,000", desc: "A shop or support bot for your business", features: ["Everything in Essential", "Payments", "Admin panel", "Broadcasts"], featured: true },
      { name: "Advanced", price: "৳25,000", desc: "A full Telegram Mini App", features: ["Everything in Business", "Web app interface", "Wallet & payments", "Backend API"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "ecommerce",
    name: "E-commerce Development",
    short: "E-commerce",
    tagline: "Online stores built to sell — fast checkout, local and global payments.",
    icon: "ShoppingCart",
    tags: ["Shopify", "WooCommerce", "Headless"],
    from: "৳18,000",
    stack: ["Shopify", "WooCommerce", "Next.js Commerce", "Stripe", "SSLCommerz", "bKash"],
    features: ["Custom storefront design", "Local & international payments", "Inventory & order management", "Delivery partner integration", "Abandoned cart recovery", "SEO-optimised product pages"],
    deliverables: ["Store design", "Configured store", "Payment setup", "Product import", "Staff training"],
    accent: "from-emerald-500 to-teal-400",
    packages: [
      { name: "Essential", price: "৳18,000", desc: "Start selling online quickly", features: ["Store setup & design", "bKash / Nagad / card payments", "Delivery setup", "Order management"] },
      { name: "Business", price: "৳24,000", desc: "A custom-designed store for a growing brand", features: ["Everything in Essential", "Custom design", "Integrations", "Email & SMS updates"], featured: true },
      { name: "Advanced", price: "৳29,000", desc: "High-performance commerce with custom logic", features: ["Everything in Business", "Custom storefront", "Multi-currency", "ERP & stock sync"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "ai-automation",
    name: "AI & Automation",
    short: "AI & Automation",
    tagline: "AI assistants and automated workflows that save hours every week.",
    icon: "Sparkles",
    tags: ["AI agents", "Chatbots", "Workflows"],
    from: "৳16,000",
    stack: ["Claude API", "OpenAI API", "LangGraph", "n8n", "Python", "Vector DBs"],
    features: ["AI chat assistants on your data", "Document & email processing", "Workflow automation across tools", "AI features inside your product", "Data extraction & reporting", "Secure, private deployments"],
    deliverables: ["Use-case audit", "Working AI system", "Integrations", "Monitoring dashboard"],
    accent: "from-pink-500 to-rose-500",
    packages: [
      { name: "Essential", price: "৳16,000", desc: "Automate a repetitive task", features: ["Process review", "n8n or custom flow", "Docs", "Hand-over"] },
      { name: "Business", price: "৳21,000", desc: "An AI assistant trained on your data", features: ["Everything in Essential", "Knowledge base", "Chat widget", "Admin panel"], featured: true },
      { name: "Advanced", price: "৳27,000", desc: "AI built into your product", features: ["Everything in Business", "Agents & tools", "Quality testing", "Ongoing tuning"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "desktop-apps",
    name: "Desktop App Development",
    short: "Desktop Apps",
    tagline: "Cross-platform desktop apps for Windows, macOS and Linux.",
    icon: "Monitor",
    tags: ["Tauri", "Electron", "Cross-platform"],
    from: "৳18,000",
    stack: ["Tauri", "Electron", "Rust", "React", "SQLite", "Auto-updater"],
    features: ["One app for Windows, macOS & Linux", "Small, fast native binaries", "Offline-first with local database", "Auto-updates & code signing", "System tray & notifications", "Hardware & file system access"],
    deliverables: ["Installers for each OS", "Update server", "Source code", "Docs"],
    accent: "from-slate-400 to-zinc-500",
    packages: [
      { name: "Essential", price: "৳18,000", desc: "A focused desktop tool", features: ["Windows, macOS or Linux", "Installer", "Settings", "Local data"] },
      { name: "Business", price: "৳23,000", desc: "A polished cross-platform app", features: ["Everything in Essential", "Auto-update", "Code signing", "Local database"], featured: true },
      { name: "Advanced", price: "৳29,000", desc: "Complex desktop software", features: ["Everything in Business", "Licensing", "Sign-in & sync", "Device management"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "api-integrations",
    name: "APIs & Integrations",
    short: "APIs & Integrations",
    tagline: "Robust APIs and integrations that connect your whole stack.",
    icon: "Plug",
    tags: ["REST", "GraphQL", "Webhooks"],
    from: "৳16,000",
    stack: ["Node.js", "Go", "Python", "GraphQL", "PostgreSQL", "OpenAPI"],
    features: ["REST & GraphQL API design", "Third-party integrations", "Payment gateway integration", "Webhooks & event pipelines", "API docs (OpenAPI)", "Rate limiting & auth"],
    deliverables: ["API source", "OpenAPI docs", "Test suite", "Deployment"],
    accent: "from-lime-500 to-green-500",
    packages: [
      { name: "Essential", price: "৳16,000", desc: "Connect the tools you already use", features: ["Integration setup", "Error handling", "Docs", "Testing"] },
      { name: "Business", price: "৳20,000", desc: "A custom backend API", features: ["Everything in Essential", "Authentication", "OpenAPI docs", "Deployment"], featured: true },
      { name: "Advanced", price: "৳26,000", desc: "An API platform for partners and developers", features: ["Everything in Business", "Developer portal", "Keys & limits", "Versioning"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "ui-ux-design",
    name: "UI/UX Design",
    short: "UI/UX Design",
    tagline: "Interfaces people love to use — research, wireframes and design systems.",
    icon: "PenTool",
    tags: ["Figma", "Prototypes", "Design systems"],
    from: "৳15,000",
    stack: ["Figma", "FigJam", "Framer", "Lottie", "Spline", "Maze"],
    features: ["User research & personas", "Wireframes & user flows", "High-fidelity UI design", "Interactive prototypes", "Design systems & component libraries", "Usability testing"],
    deliverables: ["Figma files", "Prototype", "Design system", "Dev handoff"],
    accent: "from-orange-400 to-pink-500",
    packages: [
      { name: "Essential", price: "৳15,000", desc: "Clean UI design for your idea", features: ["UI design", "Revisions included", "Figma file", "Developer hand-off"] },
      { name: "Business", price: "৳18,000", desc: "Complete product design", features: ["Everything in Essential", "Research & user flows", "Clickable prototype", "Design system"], featured: true },
      { name: "Advanced", price: "৳23,000", desc: "An ongoing design partner", features: ["Everything in Business", "Ongoing design work", "Usability testing", "Brand work"] },
    ],
    faqs: commonFaq,
  },
  {
    slug: "maintenance-hosting",
    name: "Hosting + Maintenance",
    short: "Hosting + Maintenance",
    tagline: "One monthly package: we host your project, maintain it and support you all month.",
    icon: "Server",
    tags: ["Monitoring", "Maintenance", "Security"],
    from: "৳1,000/mo",
    stack: ["Docker", "Cloudflare", "Coolify", "AWS", "Uptime Kuma", "Sentry"],
    features: ["Managed hosting with SSL & CDN", "24/7 uptime monitoring", "Maintenance & bug fixes", "Security patches & updates", "Support all month", "Monthly performance reports"],
    deliverables: ["Hosting", "Maintenance", "Support all month", "Monthly report"],
    accent: "from-teal-400 to-cyan-500",
    packages: [
      { name: "Basic", price: "৳1,000/mo", desc: "For simple websites and bots", features: ["Hosting with SSL", "Maintenance & bug fixes", "Support all month", "Uptime monitoring"] },
      { name: "Medium", price: "৳1,500/mo", desc: "For business websites and apps", features: ["Everything in Basic", "Security updates", "Content changes", "Priority support"], featured: true },
      { name: "Large", price: "৳2,000/mo", desc: "For large or busy projects", features: ["Everything in Medium", "Performance tuning", "Scaling when traffic grows", "Fastest support"] },
    ],
    faqs: commonFaq,
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
export const serviceName = (slug?: string | null) => (slug === "digikit" ? "Bengalot Digikit" : slug ? serviceBySlug(slug)?.short ?? slug : "—");

type CaseStudy = {
  slug: string; client: string; title: string; service: string; metric: string; metricLabel: string;
  industry: string; color: string; problem: string; built: string;
  url?: string; // live site, if public
  shots?: { desktop: string; phone: string }; // real screenshots; without them the service illustration is shown
};

export const caseStudies: CaseStudy[] = [
  { slug: "chv-host", client: "CHV Host", title: "Hosting company website where customers order, pay and manage everything", service: "websites", metric: "Live", metricLabel: "at chvhost.com", industry: "Web hosting", color: "from-indigo-600/40 to-cyan-600/10", problem: "A Bangladeshi hosting company needed its own branded website, connected to the WHMCS billing system it already runs on.", built: "A fast storefront with live plans and prices from WHMCS, domain search, cart and checkout with ZiniPay, plus a customer account for services, domains, invoices and support tickets.", url: "https://chvhost.com", shots: { desktop: "/images/work/chv-host-desktop.webp", phone: "/images/work/chv-host-phone.webp" } },
  { slug: "nc-trade-center", client: "NC Trade Center", title: "Order-taking apps for a cosmetics wholesaler, from shop visit to packing list", service: "mobile-apps", metric: "2 apps", metricLabel: "owner & sales team", industry: "Wholesale", color: "from-blue-600/40 to-sky-600/10", problem: "Sales reps took shop orders on paper or by phone, so the owner had no live view of orders, product totals or stock.", built: "An Android app for sales reps that takes orders even without internet, and a Windows and Android app for the owner to control products, stock and orders, see totals per product and print them. In Bangla and English.", shots: { desktop: "/images/work/nc-trade-center-desktop.webp", phone: "/images/work/nc-trade-center-phone.webp" } },
  { slug: "northwind", client: "Northwind Labs", title: "Analytics SaaS that onboarded 1,200 teams in 3 months", service: "saas", metric: "1,200", metricLabel: "teams onboarded", industry: "Fintech", color: "from-violet-600/40 to-indigo-600/10", problem: "Their team tracked customers in spreadsheets, and every report took days to put together.", built: "A multi-tenant analytics dashboard with live charts, alerts and subscription billing — launched as an MVP in seven weeks." },
  { slug: "pixel-guild", client: "Pixel Guild", title: "Discord bot running moderation for a 48k-member community", service: "discord-bots", metric: "48k", metricLabel: "members served", industry: "Gaming", color: "from-indigo-600/40 to-blue-600/10", problem: "A fast-growing Discord server was flooded with spam and support requests that moderators handled by hand.", built: "A moderation and ticket bot with logs, an economy system and a web dashboard for the server admins." },
  { slug: "fresh-basket", client: "Fresh Basket", title: "Grocery app that lifted repeat orders by 37%", service: "mobile-apps", metric: "+37%", metricLabel: "repeat orders", industry: "Retail", color: "from-emerald-600/40 to-teal-600/10", problem: "Customers ordered groceries by phone and chat messages, orders got lost, and few people came back for a second order.", built: "An Android & iOS grocery app with a simple catalogue, saved baskets, delivery tracking and push-notification offers." },
  { slug: "chai-shop", client: "Chai Shop", title: "Telegram ordering bot processing 300+ orders a week", service: "telegram-bots", metric: "300+", metricLabel: "orders / week", industry: "Food & Beverage", color: "from-sky-600/40 to-cyan-600/10", problem: "At rush hour, orders arrived through chats and calls faster than the team could write them down.", built: "A Telegram bot with a menu, cart, online payment and an automatic “your order is ready” message." },
  { slug: "lumen", client: "Lumen GmbH", title: "Cross-distro Linux VPN client shipped as Flatpak & deb", service: "linux-apps", metric: "5", metricLabel: "distros supported", industry: "Security", color: "from-amber-600/40 to-orange-600/10", problem: "Their VPN had no proper Linux app, so users had to set it up by hand from the command line.", built: "A native Linux VPN client with a simple interface, packaged for five distros as Flatpak and deb." },
  { slug: "stylehub", client: "StyleHub", title: "Shopify store rebuild that cut load time to 1.1s", service: "ecommerce", metric: "1.1s", metricLabel: "page load", industry: "Fashion", color: "from-pink-600/40 to-rose-600/10", problem: "Their online store was slow on phones, and shoppers left before product pages finished loading.", built: "A rebuilt Shopify store with a fast custom theme, cleaner product pages and a smoother checkout." },
];

export const testimonials = [
  { quote: "Bengalot shipped our MVP in seven weeks and it just worked. Communication was clear every single day.", name: "Sarah Khan", role: "Founder, Northwind Labs", project: "northwind" },
  { quote: "Our Discord server went from chaos to calm. The bot and dashboard are rock solid.", name: "Rafi Ahmed", role: "Community Lead, Pixel Guild", project: "pixel-guild" },
  { quote: "They understood our business, not just the code. The app paid for itself in two months.", name: "Emma Lee", role: "COO, Fresh Basket", project: "fresh-basket" },
  { quote: "Professional, fast and honest about timelines. We now run every new product through them.", name: "Tom Becker", role: "CTO, Lumen GmbH", project: "lumen" },
];

export const processSteps = [
  { title: "Chat on WhatsApp", desc: "Tell us your idea, examples and deadline. We ask the right questions — voice notes welcome." },
  { title: "Free designs", desc: "We send free design samples or demo websites. No payment until you choose one." },
  { title: "Confirm the demo", desc: "Pick a design, ask for changes and agree one fixed price. No advance payment." },
  { title: "Build", desc: "We build your final project and send you progress updates on WhatsApp." },
  { title: "Proof video & payment", desc: "We send a tutorial video that shows your finished software working. Pay after that, and it's yours." },
  { title: "Hosting + maintenance", desc: "Optional monthly package with support all month, from ৳1,000. Billed automatically and paid with ZiniPay." },
];

export const faqs = [
  { q: "What does Bengalot offer?", a: "Two things. SaaS products are ready-made software you use on a monthly subscription; the first is Bengalot Digikit for service shops, coming soon. Software building is where we make your own website, app, bot or system." },
  { q: "Do I pay anything in advance?", a: "No. You see a free demo and confirm it, then we build your project. You pay only after we send a tutorial video that shows your finished software working." },
  { q: "How much does a project cost?", a: "Projects start from ৳15,000. Each service has its own price, because a simple website takes far less work than a mobile app or a SaaS platform — open any service page to see its plans. After you choose a free design, you get one fixed price in writing — no surprises. You can pay with bKash, Nagad, Rocket or card." },
  { q: "How do payments work?", a: "When your software is finished, we send a tutorial video as proof that it works. You then pay the full bill, before handover. We send the bill and payment details on WhatsApp." },
  { q: "How long does it take?", a: "It depends on the features and complexity of your project. You get a clear timeline with milestones in writing before we start." },
  { q: "Can you host and manage my website?", a: "Yes — as an optional add-on for projects we build (hosting isn't sold on its own). Hosting, maintenance and support all month come in one package, from ৳1,000 per month depending on the size of your project. It's billed automatically and we email you before each renewal." },
  { q: "Can I track my project?", a: "Yes. While we build, we send progress updates and demos on WhatsApp. If you join our monthly hosting + maintenance plan after delivery, you get a client ID and login for support tickets and bills." },
  { q: "I'm outside Bangladesh — can I work with you?", a: "Of course. International clients pay by bank transfer: email support@bengalot.com with your invoice number and we'll send our bank details." },
];

export const stats = [
  { value: 150, suffix: "+", label: "Projects delivered" },
  { value: 90, suffix: "+", label: "Happy clients" },
  { value: 14, suffix: "", label: "Countries served" },
  { value: 98, suffix: "%", label: "Client satisfaction" },
];

export const techStack = [
  "Next.js", "React", "TypeScript", "Node.js", "Flutter", "React Native", "Rust", "Go", "Python",
  "PostgreSQL", "Redis", "Docker", "Stripe", "Tailwind CSS", "discord.js", "aiogram", "Tauri", "GTK", "Figma", "Cloudflare",
];

export const industries = [
  { icon: "Wallet", name: "Fintech", desc: "Dashboards, wallets, payment flows" },
  { icon: "ShoppingCart", name: "E-commerce & retail", desc: "Stores, POS, delivery apps" },
  { icon: "Gamepad2", name: "Gaming communities", desc: "Discord bots, dashboards, economies" },
  { icon: "GraduationCap", name: "Education", desc: "LMS, course platforms, quiz bots" },
  { icon: "HeartPulse", name: "Healthcare", desc: "Booking, telehealth, records" },
  { icon: "UtensilsCrossed", name: "Food & beverage", desc: "Ordering bots, menus, loyalty" },
  { icon: "Building2", name: "Real estate", desc: "Listings, CRM, virtual tours" },
  { icon: "Truck", name: "Logistics", desc: "Tracking, fleet & warehouse tools" },
];

export const company = {
  name: "Bengalot Software Agency",
  short: "Bengalot",
  email: "info@bengalot.com",
  phone: "+880 1410-608638",
  address: "Dhaka, Bangladesh",
};
