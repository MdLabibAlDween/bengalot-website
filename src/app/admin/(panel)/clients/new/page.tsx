import { PageHeader, Panel, btnPrimary } from "@/components/app/shell";
import { createClient } from "../../actions";
import { ClientFields } from "@/components/app/client-fields";
import { requireStaff } from "@/lib/auth";

export default async function NewClientPage() {
  await requireStaff(["admin", "staff"]);
  return (
    <>
      <PageHeader title="New client" desc="Next you start their monthly plan, record the first payment and create their login." />
      <Panel className="max-w-3xl">
        <form action={createClient} className="space-y-6 p-6">
          <ClientFields />
          <button className={btnPrimary}>Create client</button>
        </form>
      </Panel>
    </>
  );
}
