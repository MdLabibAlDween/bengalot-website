"use server";

import { get, run } from "@/lib/db";
import { setStage } from "@/lib/workflow";
import { notifyStaff } from "@/lib/notify";

export type ChoiceState = { ok?: boolean; error?: string } | null;

/** Public: the client picks a free design (identified by the private proposal token). */
export async function chooseDesign(_: ChoiceState, fd: FormData): Promise<ChoiceState> {
  const token = String(fd.get("token") ?? "");
  const designId = Number(fd.get("design_id"));
  const note = String(fd.get("customization") ?? "").trim().slice(0, 4000);
  const p = get<{ id: number; name: string; stage: string }>("SELECT id, name, stage FROM projects WHERE proposal_token = ?", token);
  if (!p) return { error: "invalid" };
  if (!["design", "decision"].includes(p.stage)) return { error: "locked" };
  const d = get<{ id: number; title: string }>("SELECT id, title FROM project_designs WHERE id = ? AND project_id = ?", designId, p.id);
  if (!d) return { error: "pick" };
  run("UPDATE projects SET chosen_design_id = ?, customization = ?, decided_at = datetime('now') WHERE id = ?", d.id, note || null, p.id);
  if (p.stage === "design") setStage(p.id, "decision");
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", "client (proposal link)", `Client chose "${d.title}" for project #${p.id}`);
  await notifyStaff(`Client chose a design: ${p.name}`, `The client picked “${d.title}”.${note ? `\n\nCustomization:\n${note}` : ""}\n\nNext: agree the final quote on WhatsApp and send the advance invoice.`, `/admin/projects/${p.id}`);
  return { ok: true };
}
