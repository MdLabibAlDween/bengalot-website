"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { run } from "@/lib/db";
import { linkByToken, linkSamples } from "@/lib/samples";
import { notifyStaff } from "@/lib/notify";

export type AnswerState = { ok?: boolean; error?: "pick" | "failed" };

/** Public: the customer answers from their private samples link. */
export async function sendAnswer(fd: FormData): Promise<AnswerState> {
  const l = linkByToken(String(fd.get("token") ?? ""));
  if (!l) return { error: "failed" };
  const none = fd.get("none") === "1";
  const chosen = none ? undefined : linkSamples(l.id).find((s) => s.id === Number(fd.get("sample")));
  if (!none && !chosen) return { error: "pick" };
  const text = (k: string) => String(fd.get(k) ?? "").trim().slice(0, 3000) || null;
  const add = text("add");
  const remove = text("remove");
  run(
    "UPDATE sample_links SET chosen_id = ?, wants_none = ?, add_text = ?, remove_text = ?, decided_at = datetime('now'), seen = 0 WHERE id = ?",
    chosen?.id ?? null, none ? 1 : 0, add, remove, l.id,
  );
  run("INSERT INTO audit_log (user_email, action) VALUES (?, ?)", "customer (samples link)", `${l.name} answered samples link #${l.id}`);
  revalidatePath("/admin", "layout");
  after(() =>
    notifyStaff(
      `${l.name} answered your samples`,
      `Chose: ${chosen?.title ?? "none of these, wants other samples"}\n\nWants added:\n${add ?? "—"}\n\nDoesn't want:\n${remove ?? "—"}`,
      "/admin/samples",
    ).catch(() => {}),
  );
  return { ok: true };
}
