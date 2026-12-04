import { Download } from "lucide-react";
import { Badge, Empty, PageHeader, Panel, Stat, btnPrimary, btnSecondary, td, th } from "@/components/app/shell";
import { all, run } from "@/lib/db";
import { date } from "@/lib/format";
import { requireStaff } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export const metadata = { title: "Newsletter subscribers" };

type Sub = { id: number; email: string; lang: string; status: string; created_at: string; unsubscribed_at: string | null };

async function removeSubscriber(fd: FormData) {
  "use server";
  await requireStaff(["admin", "staff"]);
  run("DELETE FROM subscribers WHERE id = ?", Number(fd.get("id")));
  revalidatePath("/admin/subscribers");
}

export default async function SubscribersPage() {
  await requireStaff(["admin", "staff"]);
  const subs = all<Sub>("SELECT id, email, lang, status, created_at, unsubscribed_at FROM subscribers ORDER BY id DESC");
  const active = subs.filter((s) => s.status === "active");
  const last30 = all<{ id: number }>("SELECT id FROM subscribers WHERE status = 'active' AND created_at >= datetime('now', '-30 days')");

  return (
    <>
      <PageHeader
        title="Newsletter subscribers"
        desc="People who signed up in the website footer. Each one gets a welcome email with an unsubscribe link. Export the list to send a newsletter from your email tool."
        actions={<a href="/admin/subscribers/export" className={btnPrimary}><Download className="size-4" /> Export CSV</a>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Active subscribers" value={String(active.length)} />
        <Stat label="New in the last 30 days" value={String(last30.length)} />
        <Stat label="Unsubscribed" value={String(subs.length - active.length)} />
      </div>
      <Panel className="mt-6">
        {subs.length === 0 ? (
          <Empty>No subscribers yet. They appear here when someone uses the newsletter box in the website footer.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr><th className={th}>Email</th><th className={th}>Language</th><th className={th}>Status</th><th className={th}>Signed up</th><th className={th} /></tr>
              </thead>
              <tbody>
                {subs.map((s) => (
                  <tr key={s.id} className="border-t border-line">
                    <td className={td}><a href={`mailto:${s.email}`} className="hover:text-brand">{s.email}</a></td>
                    <td className={td}>{s.lang === "bn" ? "বাংলা" : "English"}</td>
                    <td className={td}><Badge status={s.status === "active" ? "paid" : "void"}>{s.status === "active" ? "active" : "unsubscribed"}</Badge></td>
                    <td className={td}>{date(s.created_at)}</td>
                    <td className={`${td} text-right`}>
                      <form action={removeSubscriber}>
                        <input type="hidden" name="id" value={s.id} />
                        <button className={btnSecondary}>Remove</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
