/**
 * Sections switched off for now: samples, quotes and projects are handled on WhatsApp,
 * so the admin panel and client portal only cover support after delivery.
 * Nothing is deleted. To bring a section back, remove it from the list
 * (its menu item and pages return; the database rows were never touched).
 */
export const HIDDEN_ADMIN: readonly string[] = ["samples", "leads", "projects", "payments", "subscribers"];
export const HIDDEN_PORTAL: readonly string[] = ["projects"];

const under = (path: string, area: string, hidden: readonly string[]) => {
  const [, first, section] = path.split("/");
  return first === area && hidden.includes(section);
};

/** True for a page (or menu link) that belongs to a switched-off section. */
export const isHiddenPath = (path: string) => under(path, "admin", HIDDEN_ADMIN) || under(path, "portal", HIDDEN_PORTAL);
