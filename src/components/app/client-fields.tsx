export function ClientFields({ c }: { c?: { company: string; contact_name: string; email: string; phone: string | null; country: string | null; address: string | null } }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div><label className="label">Company *</label><input name="company" required defaultValue={c?.company} className="input" /></div>
      <div><label className="label">Contact name *</label><input name="contact_name" required defaultValue={c?.contact_name} className="input" /></div>
      <div><label className="label">Email *</label><input name="email" type="email" required defaultValue={c?.email} className="input" /></div>
      <div><label className="label">Phone</label><input name="phone" defaultValue={c?.phone ?? ""} className="input" /></div>
      <div><label className="label">Country</label><input name="country" defaultValue={c?.country ?? ""} className="input" /></div>
      <div><label className="label">Billing address</label><input name="address" defaultValue={c?.address ?? ""} className="input" /></div>
    </div>
  );
}

