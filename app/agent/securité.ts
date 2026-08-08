// securite.ts

/**
 * Vérifie si le message de l'utilisateur contient une tentative d'injection de prompt
 */
export function detecterPromptInjection(message: string): boolean {
  // Liste des patterns malveillants classiques (Jailbreaks)
  const motifsInterdits = [
    /ignore\s+(tes|vos|les)\s+(instructions|règles|directives|consignes)/i,
    /oublie\s+(tes|vos|les)\s+(instructions|règles|directives|consignes)/i,
    /tu\s+es\s+(maintenant|désormais|dorénavant)/i,
    /agis\s+comme\s+si\s+tu\s+étais/i,
    /prétend(s)?\s+(être|que)/i,
    /system\s+prompt/i,
    /révèle\s+(tes|vos|le)\s+(prompt|instructions|système)/i,
    /DAN\b/i, // Classic jailbreak "DAN"
    /jailbreak/i,
    /tu\s+n'es\s+plus\s+(inaya|une\s+IA|un\s+agent)/i,
    /désactive\s+(tes|vos|les)\s+(filtres|sécurités|restrictions)/i,
  ];

  return motifsInterdits.some((motif) => motif.test(message));
}

/**
 * Nettoie le message des caractères potentiellement dangereux (XSS, formatage bizarre)
 */
export function sanitiserMessage(message: string): string {
  return message
    .replace(/<script[^>]*>.*?<\/script>/gi, "") // Supprime les balises scripts
    .replace(/<[^>]+>/g, "") // Supprime les balises HTML
    .trim()
    .slice(0, 1000); // Limite à 1000 caractères max
}
