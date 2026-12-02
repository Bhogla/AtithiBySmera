import { CONTACT, WA_MESSAGES } from '@/data/site';

/** Build a wa.me URL with a pre-filled message. */
export function waLink(message: string) {
  const text = encodeURIComponent(message.trim());
  return `https://wa.me/${CONTACT.whatsappNumber}?text=${text}`;
}

export const WA = {
  general:   () => waLink(WA_MESSAGES.general),
  quote:     () => waLink(WA_MESSAGES.quote),
  catalogue: () => waLink(WA_MESSAGES.catalogue),
  category:  (title: string) => waLink(WA_MESSAGES.category(title)),
};
