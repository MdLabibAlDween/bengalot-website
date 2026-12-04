// WhatsApp link to someone else's number (used in the admin panel to message leads).
// The agency's own number is set in Admin → Site content → settings.whatsapp.
export function waTo(phone: string | null | undefined, text?: string) {
  const n = String(phone ?? "").replace(/\D/g, "");
  if (n.length < 8) return null;
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
