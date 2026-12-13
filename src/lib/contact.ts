// Contact de confiance : téléphone, WhatsApp ou Messenger. Logique pure, testée avec `node --test`.

export type ContactType = 'phone' | 'whatsapp' | 'messenger';
export const CONTACT_TYPES: ContactType[] = ['phone', 'whatsapp', 'messenger'];

export function isContactType(v: string): v is ContactType {
  return (CONTACT_TYPES as string[]).includes(v);
}

const WHATSAPP_LINK = /^(?:https?:\/\/)?(?:wa\.me|api\.whatsapp\.com|(?:www\.)?whatsapp\.com)\/\S+$/i;
const MESSENGER_LINK = /^(?:https?:\/\/)?(?:m\.me|(?:www\.)?messenger\.com|(?:www\.|m\.)?facebook\.com)\/\S+$/i;
const withHttps = (v: string) => (/^https?:\/\//i.test(v) ? v : `https://${v}`);

/**
 * Adresse à ouvrir pour joindre le contact, ou `null` si la saisie n'est pas exploitable.
 * - téléphone : numéro quelconque → `tel:`
 * - WhatsApp : lien wa.me, ou numéro au format international (+261…, 00261…) → `https://wa.me/…`
 * - Messenger : lien m.me / messenger.com / facebook.com, ou nom d'utilisateur → `https://m.me/…`
 */
export function contactUrl(type: ContactType, raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;

  if (type === 'phone') {
    const digits = v.replace(/\D/g, '');
    if (digits.length < 3 || /[a-z]/i.test(v)) return null;
    return `tel:${v.trimStart().startsWith('+') ? '+' : ''}${digits}`;
  }

  if (type === 'whatsapp') {
    if (WHATSAPP_LINK.test(v)) return withHttps(v);
    const compact = v.replace(/[\s.()-]/g, '');
    // wa.me exige l'indicatif du pays.
    if (!/^(\+|00)\d+$/.test(compact)) return null;
    const digits = compact.replace(/^\+|^00/, '');
    return digits.length >= 8 ? `https://wa.me/${digits}` : null;
  }

  if (MESSENGER_LINK.test(v)) return withHttps(v);
  const user = v.replace(/^@/, '');
  return /^[a-z0-9.]{3,50}$/i.test(user) ? `https://m.me/${user}` : null;
}
