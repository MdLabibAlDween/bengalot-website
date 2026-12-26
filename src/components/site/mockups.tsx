/* Product mockups drawn in code — used as imagery across the site.
   Each mock is designed at a fixed size (see MOCK_SIZE) and scaled with <Fit>. */
import { Fit } from "./fit";

export const MOCK_SIZE = { w: 560, h: 380 };

const dots = (
  <div className="flex gap-1.5">
    <span className="size-2.5 rounded-full bg-[#ff5f57]" />
    <span className="size-2.5 rounded-full bg-[#febc2e]" />
    <span className="size-2.5 rounded-full bg-[#28c840]" />
  </div>
);

function Browser({ url, children, light }: { url: string; children: React.ReactNode; light?: boolean }) {
  return (
    <div className={`flex h-full flex-col overflow-hidden rounded-2xl border shadow-2xl ${light ? "border-black/10 bg-white text-[#0b0d12]" : "border-white/10 bg-[#0b0d13] text-white"}`}>
      <div className={`flex items-center gap-3 border-b px-4 py-2.5 ${light ? "border-black/5 bg-[#f4f5f7]" : "border-white/5"}`}>
        {dots}
        <span className={`mx-auto rounded-md px-10 py-1 font-mono text-[10px] ${light ? "bg-white text-gray-500" : "bg-white/5 text-white/50"}`}>{url}</span>
      </div>
      <div className="flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

function Phone({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-[2.2rem] border border-white/15 bg-[#050608] p-2 shadow-2xl ${className ?? ""}`}>
      <div className="relative h-full overflow-hidden rounded-[1.8rem]">
        <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
        {children}
      </div>
    </div>
  );
}

/* ---------- Website ---------- */
export function WebsiteMock() {
  return (
    <Browser url="northwind.com" light>
      <div className="h-full bg-gradient-to-b from-[#fbfaff] to-white px-7 py-5">
        <div className="flex items-center justify-between text-[10px] text-gray-500">
          <span className="text-sm font-bold text-[#1d1b3a]">◆ Northwind</span>
          <span className="flex gap-4"><span>Product</span><span>Pricing</span><span>Docs</span><span className="rounded-full bg-[#1d1b3a] px-3 py-1 text-white">Sign up</span></span>
        </div>
        <div className="mt-8 grid grid-cols-2 items-center gap-6">
          <div>
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[9px] font-medium text-violet-700">New · AI reports</span>
            <p className="mt-3 text-[26px] font-bold leading-[1.05] tracking-tight text-[#1d1b3a]">Analytics your whole team understands</p>
            <p className="mt-2 text-[10px] leading-relaxed text-gray-500">Dashboards, alerts and reports in minutes — no SQL needed.</p>
            <div className="mt-4 flex gap-2 text-[10px]"><span className="rounded-lg bg-violet-600 px-3 py-1.5 text-white">Start free trial</span><span className="rounded-lg border px-3 py-1.5">Book demo</span></div>
          </div>
          <div className="rounded-xl border bg-white p-3 shadow-xl">
            <div className="flex gap-2">{[["Revenue", "$84k"], ["Users", "12.4k"]].map(([k, v]) => <div key={k} className="flex-1 rounded-lg bg-gray-50 p-2"><p className="text-[8px] text-gray-400">{k}</p><p className="text-sm font-bold">{v}</p></div>)}</div>
            <div className="mt-2 flex h-20 items-end gap-1.5">{[30, 50, 40, 65, 55, 80, 70, 95].map((h, i) => <span key={i} className="flex-1 rounded-t bg-gradient-to-t from-violet-500 to-fuchsia-400" style={{ height: `${h}%` }} />)}</div>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between text-[11px] font-semibold text-gray-300"><span>ACME</span><span>Globex</span><span>Initech</span><span>Umbrella</span><span>Hooli</span></div>
      </div>
    </Browser>
  );
}

/* ---------- SaaS dashboard ---------- */
export function DashboardMock() {
  return (
    <Browser url="app.yourproduct.com">
      <div className="grid h-full grid-cols-[120px_1fr]">
        <div className="border-r border-white/5 p-3 text-[10px] text-white/50">
          <p className="mb-3 text-[11px] font-semibold text-white">▲ Orbit</p>
          {["Overview", "Customers", "Billing", "Reports", "Team", "Settings"].map((l, i) => <p key={l} className={`mb-1 rounded-md px-2 py-1.5 ${i === 0 ? "bg-white/[0.07] text-white" : ""}`}>{l}</p>)}
        </div>
        <div className="space-y-3 p-4">
          <div className="grid grid-cols-3 gap-2">
            {[["MRR", "$48.2k", "+12.4%"], ["Active users", "12,840", "+8.1%"], ["Churn", "1.9%", "-0.4%"]].map(([k, v, d]) => (
              <div key={k} className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5"><p className="text-[9px] text-white/50">{k}</p><p className="mt-0.5 text-base font-semibold">{v}</p><p className="text-[9px] text-emerald-400">{d}</p></div>
            ))}
          </div>
          <div className="rounded-lg border border-white/5 bg-white/[0.02] p-3">
            <p className="text-[10px] text-white/60">Revenue</p>
            <svg viewBox="0 0 400 100" className="mt-1 h-28 w-full" preserveAspectRatio="none">
              <defs><linearGradient id="dm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7c6cff" stopOpacity=".5" /><stop offset="1" stopColor="#7c6cff" stopOpacity="0" /></linearGradient></defs>
              <path d="M0 85 C40 80 60 62 100 66 S160 45 200 50 S260 26 300 30 S360 10 400 6 V100 H0Z" fill="url(#dm)" />
              <path d="M0 85 C40 80 60 62 100 66 S160 45 200 50 S260 26 300 30 S360 10 400 6" fill="none" stroke="#a99dff" strokeWidth="2" />
            </svg>
          </div>
          <div className="space-y-1.5 text-[10px]">
            {[["Acme Inc.", "Pro", "$490"], ["Globex", "Team", "$1,290"], ["Initech", "Pro", "$490"]].map(([c, p, v]) => (
              <div key={c} className="flex items-center justify-between rounded-md bg-white/[0.02] px-2.5 py-1.5"><span>{c}</span><span className="rounded bg-violet-500/20 px-1.5 text-violet-300">{p}</span><span className="text-white/60">{v}/mo</span></div>
            ))}
          </div>
        </div>
      </div>
    </Browser>
  );
}

/* ---------- Mobile app ---------- */
export function MobileAppMock() {
  return (
    <div className="relative h-full">
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-emerald-500/20 via-transparent to-sky-500/20" />
      <Phone className="absolute left-10 top-4 h-[360px] w-[180px]">
        <div className="h-full bg-white px-3 pt-8 text-[#0b0d12]">
          <p className="text-[9px] text-gray-400">Deliver to · Gulshan 2</p>
          <p className="text-sm font-bold">Fresh groceries in 20 min</p>
          <div className="mt-2 rounded-lg bg-gray-100 px-2 py-1.5 text-[9px] text-gray-400">Search 5,000+ products</div>
          <div className="mt-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 p-2.5 text-white"><p className="text-[9px]">Weekend deal</p><p className="text-xs font-bold">30% off fruits</p></div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {[["🥑", "Avocado", "৳180"], ["🍓", "Berries", "৳250"], ["🥛", "Milk", "৳95"], ["🍞", "Bread", "৳70"]].map(([e, n, p]) => (
              <div key={n} className="rounded-lg bg-gray-50 p-1.5"><p className="text-lg">{e}</p><p className="text-[9px] font-medium">{n}</p><p className="text-[9px] text-emerald-600">{p}</p></div>
            ))}
          </div>
        </div>
      </Phone>
      <Phone className="absolute right-10 top-10 h-[340px] w-[170px] rotate-3">
        <div className="h-full bg-[#0f1115] px-3 pt-8 text-white">
          <p className="text-[9px] text-white/50">Order #1042</p>
          <p className="text-sm font-bold">On the way 🛵</p>
          <div className="mt-2 h-24 rounded-xl bg-[radial-gradient(circle_at_30%_40%,#22d3b6_0,transparent_25%),radial-gradient(circle_at_70%_60%,#7c6cff_0,transparent_25%)] bg-white/5" />
          {["Order placed", "Packed", "Out for delivery"].map((s, i) => (
            <div key={s} className="mt-2 flex items-center gap-2 text-[9px]"><span className={`size-2.5 rounded-full ${i < 2 ? "bg-emerald-400" : "bg-amber-400"}`} />{s}</div>
          ))}
          <div className="mt-3 rounded-lg bg-emerald-500 py-1.5 text-center text-[10px] font-medium">Track live</div>
        </div>
      </Phone>
    </div>
  );
}

/* ---------- Linux app ---------- */
export function LinuxMock() {
  return (
    <div className="relative h-full">
      <div className="absolute left-0 top-0 h-[250px] w-[400px] overflow-hidden rounded-xl border border-white/10 bg-[#0c0e12] font-mono text-[10.5px] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-white/5 bg-[#16181d] px-3 py-2">{dots}<span className="text-white/40">user@ubuntu: ~</span></div>
        <div className="space-y-1 p-3 leading-relaxed">
          <p><span className="text-emerald-400">user@ubuntu</span>:<span className="text-sky-400">~</span>$ flatpak install com.lumen.VPN</p>
          <p className="text-white/50">Installing 1/1… ██████████████ 100%</p>
          <p><span className="text-emerald-400">user@ubuntu</span>:<span className="text-sky-400">~</span>$ lumen-vpn connect --fastest</p>
          <p className="text-white/70">→ Selecting server… <span className="text-amber-300">Frankfurt (12 ms)</span></p>
          <p className="text-emerald-400">✔ Connected · WireGuard · 10.8.0.2</p>
          <p><span className="text-emerald-400">user@ubuntu</span>:<span className="text-sky-400">~</span>$ systemctl status lumen</p>
          <p className="text-white/70">● lumen.service — <span className="text-emerald-400">active (running)</span></p>
          <p><span className="text-emerald-400">user@ubuntu</span>:<span className="text-sky-400">~</span>$ <span className="inline-block h-3 w-1.5 translate-y-0.5 animate-pulse bg-white/70" /></p>
        </div>
      </div>
      <div className="absolute bottom-0 right-0 w-[270px] overflow-hidden rounded-xl border border-white/10 bg-[#242424] text-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#303030] px-3 py-2 text-[11px] font-semibold">Lumen VPN <span className="flex gap-1.5"><span className="size-3 rounded-full bg-white/10" /><span className="size-3 rounded-full bg-[#e95420]" /></span></div>
        <div className="p-4 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full border-4 border-emerald-400/70 bg-emerald-400/10 text-[10px] font-semibold text-emerald-300">ON</div>
          <p className="mt-3 text-xs font-semibold">Protected</p>
          <p className="text-[10px] text-white/50">Frankfurt · 12 ms · 482 Mbps</p>
          <div className="mt-3 flex justify-center gap-1.5 text-[9px]">{["deb", "rpm", "Flatpak", "AppImage"].map((t) => <span key={t} className="rounded bg-white/10 px-1.5 py-0.5">{t}</span>)}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Discord bot ---------- */
export function DiscordMock() {
  return (
    <div className="grid h-full grid-cols-[56px_130px_1fr] overflow-hidden rounded-2xl border border-white/10 bg-[#313338] text-white shadow-2xl">
      <div className="space-y-2 bg-[#1e1f22] p-2">
        {["#5865f2", "#3ba55c", "#faa61a", "#ed4245"].map((c, i) => <div key={i} className="mx-auto size-10 rounded-2xl" style={{ background: c, opacity: i ? 0.7 : 1 }} />)}
      </div>
      <div className="bg-[#2b2d31] p-2 text-[10px] text-white/50">
        <p className="mb-2 px-1 text-[11px] font-semibold text-white">Pixel Guild</p>
        {["# welcome", "# general", "# support", "# leaderboard", "🔊 Lounge"].map((c, i) => <p key={c} className={`rounded px-2 py-1 ${i === 2 ? "bg-white/10 text-white" : ""}`}>{c}</p>)}
      </div>
      <div className="flex flex-col p-3 text-[11px]">
        <div className="flex gap-2">
          <span className="size-8 shrink-0 rounded-full bg-sky-500" />
          <div><p className="font-semibold">Rafi <span className="text-[9px] font-normal text-white/40">Today at 4:20 PM</span></p><p className="text-white/80">/ticket open reason: can&apos;t claim my role</p></div>
        </div>
        <div className="mt-3 flex gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#5865f2] text-[10px] font-bold">GB</span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">GuildBot <span className="rounded bg-[#5865f2] px-1 text-[8px]">APP</span></p>
            <div className="mt-1 rounded border-l-4 border-[#5865f2] bg-[#2b2d31] p-2.5">
              <p className="font-semibold">🎫 Ticket #284 opened</p>
              <p className="mt-1 text-white/70">A moderator will be with you shortly. Average reply time: <b>3 min</b>.</p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[10px] text-white/60"><p>Priority<br /><span className="text-white">Normal</span></p><p>Assigned<br /><span className="text-white">@Mods</span></p></div>
            </div>
            <div className="mt-2 flex gap-1.5 text-[10px]">
              <span className="rounded bg-[#248046] px-2.5 py-1">Claim</span>
              <span className="rounded bg-[#4e5058] px-2.5 py-1">Add user</span>
              <span className="rounded bg-[#da373c] px-2.5 py-1">Close</span>
            </div>
          </div>
        </div>
        <div className="mt-auto rounded-lg bg-[#383a40] px-3 py-2 text-white/40">Message #support</div>
      </div>
    </div>
  );
}

/* ---------- Telegram bot ---------- */
export function TelegramMock() {
  return (
    <div className="relative h-full">
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-sky-500/25 via-transparent to-blue-600/20" />
      <Phone className="absolute left-1/2 top-2 h-[370px] w-[200px] -translate-x-1/2">
        <div className="flex h-full flex-col bg-[#0e1621] text-white">
          <div className="flex items-center gap-2 bg-[#17212b] px-3 pb-2 pt-8">
            <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-[10px]">☕</span>
            <div><p className="text-[11px] font-semibold">Chai Shop Bot</p><p className="text-[8px] text-sky-300">bot</p></div>
          </div>
          <div className="flex-1 space-y-2 p-2 text-[10px]">
            <p className="ml-auto w-fit rounded-xl rounded-br-sm bg-[#2b5278] px-2.5 py-1.5">/menu</p>
            <div className="w-[85%] rounded-xl rounded-bl-sm bg-[#182533] px-2.5 py-2">
              <p className="font-semibold">☕ Today&apos;s menu</p>
              <p className="mt-1 text-white/70">Masala chai — ৳60<br />Cold coffee — ৳150<br />Samosa ×2 — ৳40</p>
            </div>
            <div className="grid w-[85%] grid-cols-2 gap-1 text-center text-[9px]">
              {["Masala chai", "Cold coffee", "Samosa", "🛒 Cart (2)"].map((b) => <span key={b} className="rounded-md bg-[#2b5278]/60 py-1.5">{b}</span>)}
            </div>
            <div className="w-[85%] rounded-xl rounded-bl-sm bg-[#182533] px-2.5 py-2">✅ Order #A-219 paid · ready in 10 min</div>
          </div>
          <div className="m-2 rounded-full bg-[#17212b] px-3 py-1.5 text-[9px] text-white/40">Message</div>
        </div>
      </Phone>
    </div>
  );
}

/* ---------- E-commerce ---------- */
export function StoreMock() {
  return (
    <Browser url="stylehub.store" light>
      <div className="px-6 py-4">
        <div className="flex items-center justify-between text-[10px]"><span className="text-sm font-black tracking-tight">STYLEHUB</span><span className="flex gap-3 text-gray-500"><span>New</span><span>Women</span><span>Men</span><span className="rounded-full bg-black px-2 text-white">Cart 2</span></span></div>
        <div className="mt-3 flex items-end justify-between rounded-xl bg-gradient-to-r from-rose-100 to-orange-100 p-4">
          <div><p className="text-[9px] uppercase tracking-widest text-rose-600">Winter drop</p><p className="text-xl font-bold leading-tight">Up to 40% off</p></div>
          <span className="rounded-full bg-black px-3 py-1 text-[10px] text-white">Shop now</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[["from-rose-200 to-rose-300", "Wool coat", "$129"], ["from-amber-200 to-orange-300", "Knit sweater", "$59"], ["from-sky-200 to-indigo-300", "Denim jacket", "$89"], ["from-emerald-200 to-teal-300", "Scarf", "$25"]].map(([g, n, p]) => (
            <div key={n}><div className={`h-24 rounded-lg bg-gradient-to-br ${g}`} /><p className="mt-1 text-[10px] font-medium">{n}</p><p className="text-[10px] text-gray-500">{p}</p></div>
          ))}
        </div>
      </div>
    </Browser>
  );
}

/* ---------- AI assistant ---------- */
export function AIMock() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d13] p-4 text-[11px] text-white shadow-2xl">
      <div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-pink-500 to-violet-500">✦</span><p className="font-semibold">Support Assistant</p><span className="ml-auto rounded-full bg-emerald-500/15 px-2 text-[9px] text-emerald-400">online</span></div>
      <div className="mt-4 space-y-3">
        <p className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-br-sm bg-violet-600 px-3 py-2">Where is my order #4821 and can I change the address?</p>
        <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white/[0.06] px-3 py-2">
          <p>Your order is <b>packed</b> and ships tomorrow. I&apos;ve updated the address to <b>Road 12, Banani</b> ✅</p>
          <div className="mt-2 flex gap-1.5 text-[9px] text-white/50"><span className="rounded bg-white/5 px-1.5 py-0.5">Orders API</span><span className="rounded bg-white/5 px-1.5 py-0.5">CRM updated</span></div>
        </div>
        <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-violet-600 px-3 py-2">Perfect, thanks!</p>
      </div>
      <div className="mt-auto grid grid-cols-3 gap-2 text-center">
        {[["1,284", "chats / week"], ["87%", "resolved by AI"], ["14h", "saved / week"]].map(([v, l]) => <div key={l} className="rounded-lg bg-white/[0.04] p-2"><p className="text-sm font-semibold">{v}</p><p className="text-[9px] text-white/50">{l}</p></div>)}
      </div>
    </div>
  );
}

/* ---------- Code / API ---------- */
export function CodeMock() {
  const line = (n: number, c: React.ReactNode) => <p key={n}><span className="mr-4 inline-block w-4 text-right text-white/25">{n}</span>{c}</p>;
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d1017] font-mono text-[11px] text-white shadow-2xl">
      <div className="flex items-center gap-3 border-b border-white/5 px-4 py-2.5">{dots}<span className="rounded bg-white/5 px-2 py-0.5 text-white/60">routes/orders.ts</span></div>
      <div className="space-y-0.5 p-4 leading-relaxed">
        {line(1, <><span className="text-violet-400">import</span> {"{ z }"} <span className="text-violet-400">from</span> <span className="text-emerald-300">&quot;zod&quot;</span></>)}
        {line(2, "")}
        {line(3, <><span className="text-violet-400">export const</span> <span className="text-sky-300">createOrder</span> = api.<span className="text-amber-300">post</span>(<span className="text-emerald-300">&quot;/orders&quot;</span>, {"{"}</>)}
        {line(4, <>  auth: <span className="text-emerald-300">&quot;apiKey&quot;</span>, rateLimit: <span className="text-orange-300">100</span>,</>)}
        {line(5, <>  body: z.object({"{"} sku: z.string(), qty: z.number() {"}"}),</>)}
        {line(6, <>  <span className="text-violet-400">async</span> handler({"{ body, user }"}) {"{"}</>)}
        {line(7, <>    <span className="text-violet-400">const</span> order = <span className="text-violet-400">await</span> db.orders.create(body)</>)}
        {line(8, <>    <span className="text-violet-400">await</span> webhooks.emit(<span className="text-emerald-300">&quot;order.created&quot;</span>, order)</>)}
        {line(9, <>    <span className="text-violet-400">return</span> order</>)}
        {line(10, "  },")}
        {line(11, "})")}
      </div>
      <div className="mt-auto border-t border-white/5 bg-black/30 p-3 text-[10px]">
        <p className="text-white/40">$ curl -X POST /orders</p>
        <p className="text-emerald-400">HTTP/1.1 201 Created · 38ms</p>
      </div>
    </div>
  );
}

/* ---------- Desktop app ---------- */
export function DesktopMock() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1b1d22] text-white shadow-2xl">
      <div className="flex items-center gap-3 bg-[#25272d] px-3 py-2 text-[10px]">{dots}<span className="mx-auto text-white/60">Inventory Pro — Windows · macOS · Linux</span></div>
      <div className="grid flex-1 grid-cols-[110px_1fr]">
        <div className="space-y-1 border-r border-white/5 p-2 text-[10px] text-white/50">{["Dashboard", "Products", "Orders", "Suppliers", "Sync"].map((l, i) => <p key={l} className={`rounded px-2 py-1.5 ${i === 1 ? "bg-sky-500/20 text-sky-300" : ""}`}>{l}</p>)}</div>
        <div className="p-3 text-[10px]">
          <div className="flex items-center justify-between"><p className="text-xs font-semibold">Products</p><span className="rounded bg-sky-500 px-2 py-0.5">+ New</span></div>
          <div className="mt-2 divide-y divide-white/5 rounded-lg border border-white/5">
            {[["Laptop stand", "SKU-104", 42], ["USB-C hub", "SKU-221", 8], ["Desk mat", "SKU-310", 120], ["Webcam 4K", "SKU-411", 3], ["Keyboard", "SKU-502", 57]].map(([n, s, q]) => (
              <div key={s as string} className="grid grid-cols-3 px-2 py-1.5"><span>{n}</span><span className="text-white/40">{s}</span><span className={Number(q) < 10 ? "text-amber-300" : "text-white/70"}>{q} in stock</span></div>
            ))}
          </div>
          <p className="mt-2 text-white/40">✓ Offline · synced 2 min ago</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- UI/UX design ---------- */
export function DesignMock() {
  return (
    <div className="grid h-full grid-cols-[1fr_150px] overflow-hidden rounded-2xl border border-white/10 bg-[#1e1e1e] text-white shadow-2xl">
      <div className="relative bg-[#2c2c2c] p-5">
        <div className="absolute left-5 top-4 text-[9px] text-white/40">Frame · Onboarding</div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {["from-orange-300 to-pink-400", "from-violet-300 to-indigo-400", "from-teal-300 to-emerald-400"].map((g, i) => (
            <div key={i} className={`h-44 rounded-xl bg-white p-2 ${i === 1 ? "outline outline-2 outline-[#0d99ff]" : ""}`}>
              <div className={`h-20 rounded-lg bg-gradient-to-br ${g}`} />
              <div className="mt-2 h-2 w-3/4 rounded bg-gray-800" /><div className="mt-1 h-1.5 w-1/2 rounded bg-gray-300" />
              <div className="mt-4 h-5 rounded-md bg-gray-900" />
            </div>
          ))}
        </div>
        <div className="absolute bottom-5 left-[46%] flex items-center gap-1"><span className="rounded-full bg-pink-500 px-2 py-0.5 text-[9px]">Aisha</span></div>
      </div>
      <div className="space-y-3 border-l border-white/10 p-3 text-[9px] text-white/60">
        <p className="font-semibold text-white">Design</p>
        <div className="grid grid-cols-2 gap-1"><span>W 240</span><span>H 480</span><span>R 16</span><span>Fill 100%</span></div>
        <p className="font-semibold text-white">Colors</p>
        <div className="flex gap-1">{["#7c6cff", "#22d3b6", "#f472b6", "#0b0d12"].map((c) => <span key={c} className="size-5 rounded" style={{ background: c }} />)}</div>
        <p className="font-semibold text-white">Type</p>
        <p>Inter · 32/40 Bold</p><p>Inter · 14/22 Regular</p>
      </div>
    </div>
  );
}

/* ---------- Hosting / monitoring ---------- */
export function HostingMock() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d13] p-4 text-[11px] text-white shadow-2xl">
      <div className="flex items-center justify-between"><p className="font-semibold">Status · All systems operational</p><span className="flex items-center gap-1 text-emerald-400"><span className="size-2 animate-pulse rounded-full bg-emerald-400" />Live</span></div>
      <div className="mt-3 space-y-2">
        {[["Website", "99.99%"], ["API", "99.98%"], ["Database", "100%"], ["Discord bot", "99.97%"]].map(([n, u]) => (
          <div key={n}>
            <div className="flex justify-between text-[10px]"><span>{n}</span><span className="text-white/50">{u} uptime</span></div>
            <div className="mt-1 flex gap-[2px]">{Array.from({ length: 45 }).map((_, i) => <span key={i} className={`h-5 flex-1 rounded-[2px] ${i === 31 && n === "API" ? "bg-amber-400" : "bg-emerald-500/80"}`} />)}</div>
          </div>
        ))}
      </div>
      <div className="mt-auto grid grid-cols-3 gap-2 text-center">
        {[["142ms", "avg response"], ["99.9%", "uptime"], ["A+", "SSL grade"]].map(([v, l]) => <div key={l} className="rounded-lg bg-white/[0.04] p-2"><p className="text-sm font-semibold">{v}</p><p className="text-[9px] text-white/50">{l}</p></div>)}
      </div>
    </div>
  );
}

/* ---------- WhatsApp quote chat ---------- */
export function WhatsAppMock({ compact }: { compact?: boolean }) {
  return (
    <Phone className={compact ? "h-[380px] w-[200px]" : "h-[440px] w-[230px]"}>
      <div className="flex h-full flex-col bg-[#0b141a] text-white">
        <div className="flex items-center gap-2 bg-[#1f2c34] px-3 pb-2 pt-8">
          <span className="grid size-7 place-items-center rounded-full bg-gradient-to-br from-[#7c6cff] to-[#22d3b6] text-[10px] font-bold">B</span>
          <div><p className="text-[11px] font-semibold">Bengalot Software</p><p className="text-[8px] text-[#25D366]">online</p></div>
        </div>
        <div className="flex-1 space-y-1.5 bg-[radial-gradient(circle,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[length:12px_12px] p-2 text-[9.5px] leading-snug">
          <p className="ml-auto w-fit max-w-[80%] rounded-lg rounded-tr-none bg-[#005c4b] px-2 py-1.5">Hi! I need a Telegram bot for my shop 🛍️</p>
          <p className="w-fit max-w-[85%] rounded-lg rounded-tl-none bg-[#1f2c34] px-2 py-1.5">Hey 👋 Happy to help! Should it take orders and payments too?</p>
          <p className="ml-auto w-fit max-w-[80%] rounded-lg rounded-tr-none bg-[#005c4b] px-2 py-1.5">Yes, with bKash and a menu</p>
          <div className="w-fit max-w-[88%] rounded-lg rounded-tl-none bg-[#1f2c34] px-2 py-1.5">
            <p className="font-semibold">📋 Your quote</p>
            <p className="mt-0.5 text-white/75">Telegram shop bot · menus, cart, ZiniPay payments, admin panel</p>
            <p className="mt-1 font-semibold text-[#25D366]">৳ 24,000 · 10 days</p>
          </div>
          <p className="ml-auto w-fit max-w-[80%] rounded-lg rounded-tr-none bg-[#005c4b] px-2 py-1.5">Perfect, let&apos;s start! ✅</p>
        </div>
        <div className="m-2 rounded-full bg-[#1f2c34] px-3 py-1.5 text-[9px] text-white/40">Message</div>
      </div>
    </Phone>
  );
}

/* ---------- Bengalot Digikit (preview of an unreleased product) ---------- */
export function DigikitMock() {
  const jobs = [
    ["Passport form", "Customer A", "Papers checked", "৳0", "bg-sky-100 text-sky-700"],
    ["Rail ticket", "Customer B", "Ready", "৳0", "bg-emerald-100 text-emerald-700"],
    ["Land mutation", "Customer C", "In progress", "৳300", "bg-amber-100 text-amber-700"],
    ["Job application", "Customer D", "Received", "৳50", "bg-violet-100 text-violet-700"],
  ];
  return (
    <Browser url="Bengalot Digikit" light>
      <div className="grid h-full grid-cols-[112px_1fr] bg-white">
        <div className="border-r border-black/5 bg-[#fafafa] p-3 text-[10px] text-gray-500">
          <p className="mb-3 text-[12px] font-bold text-[#1d1b3a]">Digikit</p>
          {["Jobs", "Customers", "Services", "Payments", "Summary"].map((l, i) => <p key={l} className={`mb-1 rounded-md px-2 py-1.5 ${i === 0 ? "bg-violet-600 font-medium text-white" : ""}`}>{l}</p>)}
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-bold text-[#1d1b3a]">Today&apos;s jobs</p>
            <span className="rounded-lg bg-violet-600 px-3 py-1.5 text-[10px] font-medium text-white">+ New job</span>
          </div>
          <div className="mt-3 overflow-hidden rounded-lg border border-black/10 text-[10px]">
            <div className="grid grid-cols-[1.3fr_1fr_1.1fr_.6fr] bg-gray-50 px-3 py-2 text-gray-500"><span>Service</span><span>Customer</span><span>Status</span><span className="text-right">Due</span></div>
            {jobs.map(([s, c, st, due, tone]) => (
              <div key={s} className="grid grid-cols-[1.3fr_1fr_1.1fr_.6fr] items-center border-t border-black/5 px-3 py-2.5"><span className="font-semibold">{s}</span><span className="text-gray-500">{c}</span><span><span className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${tone}`}>{st}</span></span><span className="text-right">{due}</span></div>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-black/10 p-3 text-[10px]">
            <p className="font-semibold">Papers for passport form</p>
            <div className="mt-2 flex gap-4 text-gray-600"><span className="text-emerald-700">✓ NID copy</span><span className="text-emerald-700">✓ Phone number</span><span>○ Address proof</span></div>
          </div>
        </div>
      </div>
    </Browser>
  );
}

/* ---------- Mapping ---------- */
const bySlug: Record<string, () => React.ReactElement> = {
  digikit: DigikitMock,
  websites: WebsiteMock,
  "mobile-apps": MobileAppMock,
  saas: DashboardMock,
  "linux-apps": LinuxMock,
  "discord-bots": DiscordMock,
  "telegram-bots": TelegramMock,
  ecommerce: StoreMock,
  "ai-automation": AIMock,
  "desktop-apps": DesktopMock,
  "api-integrations": CodeMock,
  "ui-ux-design": DesignMock,
  "maintenance-hosting": HostingMock,
};

export function ServiceVisual({ slug, className }: { slug: string; className?: string }) {
  const M = bySlug[slug] ?? WebsiteMock;
  return (
    <Fit width={MOCK_SIZE.w} height={MOCK_SIZE.h} className={className}>
      <M />
    </Fit>
  );
}
