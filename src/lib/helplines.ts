import { getLocales } from 'expo-localization';

export type Helpline = { name: string; phone?: string; url?: string; description: string };

/**
 * Lignes d'aide par pays (code ISO). À compléter et vérifier avant publication.
 * Sources : santepubliquefrance.fr / sites officiels des services.
 */
const HELPLINES: Record<string, Helpline[]> = {
  FR: [
    { name: 'Tabac Info Service', phone: '3989', url: 'https://www.tabac-info-service.fr', description: 'Tabac — gratuit' },
    { name: 'Alcool Info Service', phone: '0980980930', url: 'https://www.alcool-info-service.fr', description: 'Alcool — anonyme et gratuit' },
    { name: 'Joueurs Info Service', phone: '0974751313', url: 'https://www.joueurs-info-service.fr', description: 'Jeux d’argent' },
    { name: 'Drogues Info Service', phone: '0800231313', url: 'https://www.drogues-info-service.fr', description: 'Drogues — anonyme et gratuit' },
  ],
};

export function helplinesForDevice(): { country: string; lines: Helpline[] } {
  const country = getLocales()[0]?.regionCode ?? 'FR';
  return { country, lines: HELPLINES[country] ?? HELPLINES.FR };
}
