/* Booking Reply Links */
// Pre-filled replies for the three ways staff answer a guest. Nothing is
// sent from here: each link opens the staff member's own mail app,
// WhatsApp or phone.

const firstName = (name = "") => name.trim().split(/\s+/)[0] || "there";

/** "0772 123456" or "+256 772 123456" → "256772123456", for wa.me. */
export function whatsappNumber(phone = "") {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `256${digits.slice(1)}`;
  if (digits.length === 9) return `256${digits}`; // "772 123456" without the 0
  return digits;
}

function message(booking, names) {
  const who = booking.talentIds.map((id) => names.get(id) ?? id).join(", ");
  return [
    `Hello ${firstName(booking.name)},`,
    "",
    `Thank you for your booking request (${booking.reference}) with The Artistry360 for ${who}.`,
    "We're checking availability for your dates and will come back to you shortly.",
    "",
    "The Artistry360",
  ].join("\n");
}

/** The links a request can be answered with; a channel without a contact is left out. */
export function replyLinks(booking, names) {
  const text = message(booking, names);
  const wa = whatsappNumber(booking.phone);
  return [
    booking.email && { via: "email", label: "Email", href: `mailto:${booking.email}?subject=${encodeURIComponent(`Your booking request ${booking.reference}`)}&body=${encodeURIComponent(text)}` },
    wa && { via: "WhatsApp", label: "WhatsApp", href: `https://wa.me/${wa}?text=${encodeURIComponent(text)}` },
    booking.phone && { via: "phone", label: "Call", href: `tel:${booking.phone.replace(/[^+\d]/g, "")}` },
  ].filter(Boolean);
}
