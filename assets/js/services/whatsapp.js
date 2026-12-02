// Pure business logic for the "Send on WhatsApp" contact option.

/** Build the pre-filled message text from the contact form values. */
export function buildWhatsAppMessage(values, greeting) {
  const lines = [greeting, '', `Name: ${values.name}`, `Phone: ${values.phone}`];
  if (values.email) lines.push(`Email: ${values.email}`);
  lines.push(`Service: ${values.service}`, '', values.message);
  return lines.join('\n');
}

/** Full wa.me link for a message. */
export function buildWhatsAppUrl({ baseUrl, number }, text) {
  return `${baseUrl}${number}?text=${encodeURIComponent(text)}`;
}
