import { PageHeader, Panel, btnPrimary } from "@/components/app/shell";
import { all } from "@/lib/db";
import { services } from "@/lib/content";
import { today } from "@/lib/format";
import { requireStaff } from "@/lib/auth";
import { createProject } from "../../actions";

export default async function NewProject({ searchParams }: PageProps<"/admin/projects/new">) {
  await requireStaff(["admin", "staff"]);
  const pre = Number((await searchParams).client) || undefined;
  const clients = all<{ id: number; company: string }>("SELECT id, company FROM clients ORDER BY company");
  return (
    <>
      <PageHeader title="New project" />
      <Panel className="max-w-3xl">
        <form action={createProject} className="grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Project name *</label><input name="name" required className="input" /></div>
          <div>
            <label className="label">Client *</label>
            <select name="client_id" required defaultValue={pre} className="input">
              {clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Service</label>
            <select name="service" className="input">{services.map((s) => <option key={s.slug} value={s.slug}>{s.short}</option>)}</select>
          </div>
          <div><label className="label">Budget (BDT)</label><input name="budget" inputMode="decimal" className="input" placeholder="50000" /></div>
          <div />
          <div><label className="label">Start date</label><input type="date" name="start_date" defaultValue={today()} className="input" /></div>
          <div><label className="label">Due date</label><input type="date" name="due_date" className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Description</label><textarea name="description" rows={4} className="input" /></div>
          <div className="sm:col-span-2"><button className={btnPrimary}>Create project</button></div>
        </form>
      </Panel>
    </>
  );
}
