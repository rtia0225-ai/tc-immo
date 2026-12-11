// Génère le texte du contrat de prestation (utilisé par
// validateMilestoneSchedule dans app/projects/actions.js, et par le hook
// de simulation onSimulationScheduleSubmitted dans lib/simulation.js).
// Fichier séparé (plutôt que défini dans actions.js, qui est "use server"
// et n'autorise que des exports async) pour pouvoir être réutilisé des
// deux côtés sans import circulaire.
export function buildContractContent({ clientName, artisanName, trade, title, description, amount, currency, milestoneRows }) {
  const scheduleText = milestoneRows
    .map((m) => `  - ${m.title} : ${m.payment_percentage}% (${m.amount} ${currency})`)
    .join("\n");

  return `CONTRAT DE PRESTATION, TCHOLDING-IMMO

Entre le client ${clientName || ""} et le prestataire ${artisanName || ""} (${trade || ""}).

Objet : ${title}
Description : ${description || "Non précisée"}
Montant convenu : ${amount} ${currency}

Échéancier de paiement convenu :
${scheduleText || "  (aucune étape définie)"}

Le paiement du client est séquestré sur la plateforme TCHolding-Immo. Chaque montant listé ci-dessus n'est libéré au prestataire qu'après validation, par le professionnel, de l'étape correspondante.

Chaque prestataire du projet est indépendant : ce contrat ne concerne que sa propre prestation, à ses propres conditions.

En signant ce contrat, les deux parties reconnaissent avoir convenu de ces termes et acceptent de débuter les travaux dans ce cadre.`;
}
