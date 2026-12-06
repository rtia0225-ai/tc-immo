// Le client ne doit jamais voir le nom de famille d'un professionnel sur
// la plateforme (profil, conversations, projet, paiement...) : seulement
// un prénom, le premier s'il en a plusieurs. Le professionnel voit son
// propre nom complet dans son espace, et l'équipe TC-Immo (admin) voit
// toujours les noms complets — cf. consigne Rose du 2026-11-21.
export function firstNameOnly(fullName, fallback = "Professionnel") {
  const trimmed = (fullName || "").trim();
  if (!trimmed) return fallback;
  return trimmed.split(/\s+/)[0];
}

// Un testeur qui voit des professionnels de test mélangés aux vrais doit
// pouvoir les reconnaître au premier coup d'œil pour savoir lesquels
// contacter (cf. demande de Rose du 2026-12-06). Ne jamais appeler cette
// fonction pour un vrai client : ces profils ne lui sont de toute façon
// jamais montrés.
export function tradeLabel(trade, isTestBot) {
  return isTestBot ? `${trade} (test)` : trade;
}
