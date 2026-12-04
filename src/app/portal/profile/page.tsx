import { PageHeader, Panel } from "@/components/app/shell";
import { get } from "@/lib/db";
import { requireClient } from "@/lib/auth";
import { PasswordForm, ProfileForm } from "./forms";

export const metadata = { title: "Profile" };

export default async function PortalProfile() {
  const s = await requireClient();
  const c = get<{ company: string; contact_name: string; phone: string | null; country: string | null; address: string | null }>(
    "SELECT company, contact_name, phone, country, address FROM clients WHERE id = ?",
    s.clientId,
  );
  const details = {
    name: s.name,
    email: s.email,
    company: c?.company ?? "",
    phone: c?.phone ?? "",
    country: c?.country ?? "",
    address: c?.address ?? "",
  };
  return (
    <>
      <PageHeader title="Profile" desc="Your details and sign-in settings." />
      <div className="grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3"><Panel title="Your details"><ProfileForm details={details} /></Panel></div>
        <div className="xl:col-span-2"><Panel title="Change password"><PasswordForm /></Panel></div>
      </div>
    </>
  );
}
