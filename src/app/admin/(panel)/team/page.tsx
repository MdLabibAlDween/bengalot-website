import { Trash2 } from "lucide-react";
import { Badge, PageHeader, Panel, td, th } from "@/components/app/shell";
import { all } from "@/lib/db";
import { requireStaff } from "@/lib/auth";
import { date } from "@/lib/format";
import { removeUser } from "../actions";
import { StaffForm } from "./staff-form";

const perms = [
  ["Leads & clients", "✓", "—", "✓"],
  ["Projects & tasks", "✓", "—", "✓"],
  ["Invoices & payments", "✓", "✓", "—"],
  ["Support tickets", "✓", "—", "✓"],
  ["Team & access", "✓", "—", "—"],
];

export default async function TeamPage() {
  const me = await requireStaff(["admin"]);
  const users = all<{ id: number; name: string; email: string; role: string; company: string | null; created_at: string }>(
    "SELECT u.*, c.company FROM users u LEFT JOIN clients c ON c.id = u.client_id ORDER BY CASE u.role WHEN 'client' THEN 1 ELSE 0 END, u.name",
  );
  const log = all<{ id: number; user_email: string; action: string; created_at: string }>("SELECT * FROM audit_log ORDER BY id DESC LIMIT 15");
  const isAdmin = me?.role === "admin";
  return (
    <>
      <PageHeader title="Team & access" desc="Staff accounts, client portal users, permissions and audit log." />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel title="Users">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px]">
                <thead className="border-b border-line"><tr><th className={th}>Name</th><th className={th}>Role</th><th className={th}>Added</th><th /></tr></thead>
                <tbody className="divide-y divide-line">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className={td}>{u.name}<span className="block text-xs text-muted">{u.email}{u.company ? ` · ${u.company}` : ""}</span></td>
                      <td className={td}><Badge status={u.role === "admin" ? "proposal" : u.role === "client" ? "draft" : "sent"}>{u.role}</Badge></td>
                      <td className={`${td} text-muted`}>{date(u.created_at)}</td>
                      <td className={td}>
                        {isAdmin && u.id !== me?.userId && (
                          <form action={removeUser}>
                            <input type="hidden" name="id" value={u.id} />
                            <button className="text-muted hover:text-red-400" aria-label={`Remove ${u.email}`}><Trash2 className="size-4" /></button>
                          </form>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <Panel title="Role permissions">
            <table className="w-full">
              <thead className="border-b border-line"><tr><th className={th}>Area</th><th className={th}>Admin</th><th className={th}>Finance</th><th className={th}>Staff</th></tr></thead>
              <tbody className="divide-y divide-line">
                {perms.map(([a, ...r]) => <tr key={a}><td className={td}>{a}</td>{r.map((v, i) => <td key={i} className={`${td} ${v === "✓" ? "text-emerald-400" : "text-muted"}`}>{v}</td>)}</tr>)}
              </tbody>
            </table>
          </Panel>
        </div>
        <div className="space-y-6">
          {isAdmin && <Panel title="Add team member"><StaffForm /></Panel>}
          <Panel title="Audit log">
            <ul className="divide-y divide-line">
              {log.map((l) => (
                <li key={l.id} className="px-5 py-2.5 text-sm">
                  <p>{l.action}</p>
                  <p className="text-xs text-muted">{l.user_email} · {date(l.created_at)}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
