// Contenu légal "source unique" pour les documents que les testeurs
// doivent signer avant d'accéder au site. Garder ce fichier synchronisé
// avec la dernière version que Rose fournit (NDA_TCHolding-Immo) — ne
// jamais improviser un texte différent de celui qu'elle a validé.
// Chaque paragraphe peut contenir du gras au format **texte**.

// Version texte brut (sans **) du même contenu, pour l'envoi par e-mail.
export function ndaPlainText(participantName, participantContact, signedAt) {
  const paragraphs = ndaParagraphs(participantName, participantContact).map((p) => p.replace(/\*\*/g, ""));
  const signatureLine = signedAt
    ? `\nSigné par ${participantName} le ${new Date(signedAt).toLocaleString("fr-FR")}.`
    : "";
  return paragraphs.join("\n\n") + signatureLine;
}

export function ndaParagraphs(participantName, participantContact) {
  return [
    "**ACCORD DE CONFIDENTIALITÉ**",
    "**DOCUMENT CONFIDENTIEL**",
    `Entre **TCHolding-Immo**, représentée par Tia Carelle, Associée (« la Plateforme »), et **${participantName}**, ${participantContact} (« le Participant »).`,
    "**Article 1 — Accès au site**",
    "La Plateforme autorise le Participant à utiliser son site en avant-première, à titre bénévole. Cet accès ne crée aucun lien de travail ni droit à rémunération.",
    "**Article 2 — Confidentialité**",
    "Le Participant s'engage à ne pas divulguer, partager ou utiliser à d'autres fins les informations découvertes sur le site, y compris par captures d'écran, et à ne pas transmettre ses accès. Cet engagement dure deux (2) ans après la fin de l'accès.",
    "**Article 3 — Avis**",
    "La Plateforme peut utiliser librement les avis du Participant pour améliorer ses services.",
  ];
}
