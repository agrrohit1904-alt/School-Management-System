/**
 * Builds a WhatsApp deep link (https://wa.me/<digits>?text=<encoded>)
 * Works across mobile WhatsApp app and WhatsApp Web with zero API keys.
 */
export function buildWhatsAppDeepLink(phone: string, message: string): string {
  let digits = phone.replace(/[^\d]/g, "");
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
