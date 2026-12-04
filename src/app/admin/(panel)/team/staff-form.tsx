"use client";

import { useActionState } from "react";
import { createStaff } from "../actions";
import { btnPrimary } from "@/components/app/styles";

export function StaffForm() {
  const [state, action, pending] = useActionState(createStaff, null);
  return (
    <form action={action} className="space-y-3 p-5">
      <div><label className="label">Name</label><input name="name" required className="input" /></div>
      <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
      <div>
        <label className="label">Role</label>
        <select name="role" className="input" defaultValue="staff">
          <option value="admin">Admin — full access</option>
          <option value="finance">Finance — invoices & payments</option>
          <option value="staff">Staff — leads, projects, support</option>
        </select>
      </div>
      <div><label className="label">Temporary password (8+ chars)</label><input name="password" type="text" minLength={8} required className="input" autoComplete="new-password" /></div>
      {state?.msg && <p className={`text-sm ${state.ok ? "text-emerald-400" : "text-red-400"}`}>{state.msg}</p>}
      <button disabled={pending} className={`${btnPrimary} w-full justify-center`}>Add team member</button>
    </form>
  );
}
