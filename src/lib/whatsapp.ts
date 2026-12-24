// WhatsApp link to someone else's number (used in the admin panel).
// The agency's own number is set in Admin → Site content → settings.whatsapp.
export function waTo(phone: string | null | undefined, text?: string) {
  const n = String(phone ?? "").replace(/\D/g, "");
  if (n.length < 8) return null;
  const intl = /^01\d{9}$/.test(n) ? `88${n}` : n; // Bangladeshi number typed without the country code
  return `https://wa.me/${intl}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
