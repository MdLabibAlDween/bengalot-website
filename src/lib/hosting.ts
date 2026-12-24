import "server-only";
import { getDict } from "./i18n-server";

const FALLBACK = [1000, 1500, 2000];

/**
 * Standard monthly hosting + maintenance prices (Basic / Medium / Large project).
 * They come from the editable site prices (Admin → Site content → Prices →
 * Hosting + Maintenance), so the website and the admin form always agree.
 */
export function hostingTiers(): { name: string; amount: number }[] {
  const d = getDict("en");
  return [0, 1, 2].map((i) => {
    const name = d[`svc.maintenance-hosting.p.${i}.name`] || ["Basic", "Medium", "Large"][i];
    const amount = Number((d[`svc.maintenance-hosting.p.${i}.price`] ?? "").replace(/[^\d]/g, "")) || FALLBACK[i];
    return { name, amount };
  });
}
