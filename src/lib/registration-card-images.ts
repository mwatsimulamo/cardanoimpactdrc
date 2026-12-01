/** Images des cartes Inscription (fichiers locaux + éventuel dépôt admin atelier). */
export const registrationCardDefaults = {
  session1: "/accueil/atelier-1.jpg",
  session2: "/accueil/atelier-2.jpg",
  workshop: "/accueil/atelier-3.jpg",
} as const;

export const registrationCardSlots = ["workshop"] as const;

export type RegistrationCardSlot = (typeof registrationCardSlots)[number];

export function isRegistrationCardSlot(value: string): value is RegistrationCardSlot {
  return (registrationCardSlots as readonly string[]).includes(value);
}
