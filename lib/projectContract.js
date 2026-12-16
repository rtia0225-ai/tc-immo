// Génère le texte du contrat tripartite (Client — Professionnel —
// Plateforme) de chaque projet/mission, utilisé par validateMilestoneSchedule
// et validateParticipantMilestoneSchedule dans app/projects/actions.js, et
// par le hook de simulation onSimulationScheduleSubmitted dans
// lib/simulation.js. Fichier séparé (plutôt que défini dans actions.js, qui
// est "use server" et n'autorise que des exports async) pour pouvoir être
// réutilisé des deux côtés sans import circulaire.
//
// Contenu calé le 16/12/2026 sur le modèle fourni par Rose
// (Contrat_Tripartite_TCHolding-Immo_v1.pdf), avec trois adaptations
// demandées : l'échéancier réel (étapes/pourcentages/montants) est intégré
// dans l'Article 2 plutôt que renvoyé abstraitement à la Plateforme ; les
// champs "numéro RCCM"/"identifiant" du modèle (non disponibles côté
// données) sont retirés, comme déjà fait pour les contrats de partenariat
// pro (lib/providerContracts.js) ; la clause de clôture renvoie à la copie
// disponible sur la Plateforme plutôt qu'à un envoi par e-mail.
//
// Le texte retourné est une suite de paragraphes joints par "\n\n" (même
// convention que providerContractPlainText), avec balisage **gras** —
// stocké tel quel dans contracts.content, puis re-découpé en paragraphes
// par la page de contrat pour être rendu avec ContractDocument.

function formatMilestoneLine(m, currency) {
  return `- ${m.title} : ${m.payment_percentage}% (${m.amount} ${currency})`;
}

// Regroupe les coordonnées du client (profiles.phone / city / country /
// home_address_text) en une courte mention à insérer dans l'intro du
// contrat. N'invente rien : chaque partie est omise si la donnée manque.
export function formatClientContact({ phone, city, country, home_address_text } = {}) {
  const address = home_address_text || [city, country].filter(Boolean).join(", ");
  return [address ? `domicilié ${address}` : null, phone ? `téléphone ${phone}` : null].filter(Boolean).join(", ");
}

export function buildContractContent({
  clientName,
  clientContact,
  artisanName,
  trade,
  title,
  description,
  amount,
  currency,
  milestoneRows,
}) {
  const scheduleLines = (
    milestoneRows && milestoneRows.length
      ? milestoneRows.map((m) => formatMilestoneLine(m, currency))
      : ["- (aucune étape définie pour le moment)"]
  ).join("\n");

  const clientLabel = clientName || "…………………………………";
  const artisanLabel = artisanName || "…………………………………";

  const paragraphs = [
    "**CONTRAT DE COLLABORATION TRIPARTITE**",
    "**Client — Professionnel — Plateforme TCHolding-Immo**",
    "**DOCUMENT CONFIDENTIEL**",
    `Entre les soussignés TCHolding-Immo, société à responsabilité limitée unipersonnelle (SARLU), dont le siège est situé à Cocody Riviera 2, Abidjan, représentée par Mokou Joelle, en qualité de Gérante, ci-après « la Plateforme » ; le client, **${clientLabel}**${clientContact ? `, ${clientContact}` : ""}, ci-après « le Client » ; et le professionnel, **${artisanLabel}**${trade ? ` (${trade})` : ""}, ci-après « le Professionnel ». Ensemble « les Parties ». Il a été convenu ce qui suit :`,

    "**Article 1 — Objet et esprit du contrat**",
    "Le présent contrat encadre la mission confiée par le Client au Professionnel par l'intermédiaire de la Plateforme. Il précise le rôle de chacun, pour que le projet se déroule dans un cadre clair, transparent et collaboratif.",
    "Les Parties s'engagent à agir de bonne foi, à communiquer régulièrement et à se prévenir dès qu'une difficulté apparaît, afin de la résoudre ensemble le plus tôt possible. Le Client reste maître de son projet.",

    "**Article 2 — Mission, prix et échéancier**",
    `Nature de la mission : ${title || ""}${description ? ` — ${description}` : ""}\nMontant convenu : ${amount ?? ""} ${currency || ""}\nÉchéancier de paiement convenu :\n${scheduleLines}`,
    "Le contenu détaillé de la mission, les étapes et l'échéancier ci-dessus sont enregistrés sur la Plateforme. Ils peuvent être modifiés d'un commun accord entre le Client et le Professionnel selon l'avancement du projet. Ce qui est enregistré sur la Plateforme fait foi entre les Parties et fait partie du présent contrat.",

    "**Article 3 — Rôle de la Plateforme**",
    "La Plateforme agit comme intermédiaire. Elle n'est ni maître d'ouvrage, ni maître d'œuvre, ni coordinatrice de chantier. Elle s'engage à :\n- mettre à la disposition du Client et du Professionnel un espace sécurisé et les outils nécessaires au bon déroulement de la mission (échanges, dépôt de documents, suivi de l'échéancier, paiements)\n- veiller au bon fonctionnement technique de la Plateforme et intervenir dans un délai raisonnable en cas de dysfonctionnement\n- gérer les paiements effectués par son intermédiaire selon les modalités en vigueur sur la Plateforme, dont les Parties sont informées\n- veiller au bon déroulement des échanges et au respect des règles de la Plateforme\n- accompagner les Parties dans la recherche d'une solution amiable en cas de différend, dans les conditions de l'article 8\n- remettre au Client, en fin de mission, le dossier de l'ensemble des échanges du projet, et une copie à chaque intervenant pour les échanges auxquels il a participé",
    "La Plateforme ne répond ni de la conception, ni de l'exécution des travaux, ni de la qualité technique des prestations du Professionnel.",

    "**Article 4 — Engagements du Professionnel**",
    "Le Professionnel réalise la mission convenue dans le respect des règles de l'art, des normes en vigueur et des règles de sa profession, et dans les limites de sa compétence. Il s'engage à :\n- respecter la mission, les étapes et l'échéancier enregistrés sur la Plateforme\n- justifier de l'avancement de son travail selon les moyens prévus sur la Plateforme, notamment photos, documents ou appels vidéo\n- prévenir le Client sans attendre de toute difficulté, de tout retard ou de tout besoin de modification lié à l'exécution de sa mission\n- signer lui-même les plans, notes de calcul et documents techniques qu'il produit, lorsque sa profession le prévoit\n- justifier, avant le démarrage de la mission, d'une assurance responsabilité civile professionnelle à jour\n- faire transiter par la Plateforme ses échanges, devis, livrables et paiements liés à la mission",
    "Lorsque la mission comprend le suivi ou l'exécution d'un chantier, le Professionnel en outre :\n- respecte les plans de l'architecte et, le cas échéant, les calculs et prescriptions de l'ingénieur\n- déclare sur la Plateforme les professionnels qu'il mobilise, et répond de leur travail\n- justifie d'une assurance tous risques chantier\n- fournit les factures des achats de matériel effectués pour le chantier\n- déclare au préalable sur la Plateforme toute rencontre en personne avec le Client ou son représentant",

    "**Article 5 — Engagements du Client**",
    "Le Client s'engage à :\n- régler les sommes convenues aux échéances enregistrées sur la Plateforme, et uniquement par son intermédiaire\n- prévenir sans attendre le Professionnel et la Plateforme de toute difficulté de paiement, afin qu'une solution puisse être trouvée ensemble\n- être disponible et réactif : répondre aux demandes du Professionnel et valider les livrables ou étapes dans les délais prévus sur la Plateforme\n- fournir les informations et documents nécessaires à la mission (terrain, documents fonciers, besoins, budget) et signaler tout changement de son projet\n- déclarer au préalable sur la Plateforme toute rencontre en personne avec le Professionnel",

    "**Article 6 — Modifications du projet**",
    "Si le Professionnel estime qu'une modification importante est nécessaire, il la signale au Client sur la Plateforme et ne la réalise qu'après validation du Client. Le chef de chantier respecte en particulier les plans validés : par exemple, une construction prévue en R+1 ne peut devenir plus qu'un R+1 sans nouvelle validation.",
    "Avant de valider une modification qui touche aux plans ou aux calculs, le Client consulte l'architecte et, si ses calculs sont concernés, l'ingénieur. Le Client qui valide une modification sans consulter ces professionnels en assume la responsabilité.",

    "**Article 7 — Communication et paiements**",
    "Les échanges, documents et paiements liés à la mission sont centralisés sur la Plateforme. Les visioconférences y sont transcrites automatiquement par une intelligence artificielle, ce dont les participants sont informés ; ces transcriptions servent de trace écrite et de preuve. Elles sont conservées pendant la mission, puis archivées deux (2) ans par la Plateforme avant suppression.",
    "Aucun paiement lié à la mission ne peut être effectué hors Plateforme. Les frais administratifs officiels et les fonds destinés à l'achat de matériel transitent également par la Plateforme et restent distincts des honoraires du Professionnel.",

    "**Article 8 — Responsabilités et différends**",
    "Chaque Partie répond de ses propres engagements. Le Professionnel est responsable de sa mission dans les limites de sa compétence et des présentes. Le Client est responsable de ses choix et de ses validations.",
    "En cas de désaccord, le Client et le Professionnel cherchent d'abord une solution par le dialogue, sur la Plateforme. La Plateforme peut, à la demande de l'une des Parties, les accompagner pour trouver une solution amiable. Elle n'est pas tenue de trancher les litiges d'ordre technique.",

    "**Article 9 — Fin du contrat**",
    "Le contrat prend fin à l'achèvement de la mission. Il peut aussi prendre fin plus tôt d'un commun accord, ou en cas de manquement grave d'une Partie resté sans effet après un avertissement écrit sur la Plateforme. Les prestations réalisées et validées restent dues.",

    "**Article 10 — Droit applicable**",
    "Le contrat est soumis au droit ivoirien et aux Actes uniformes OHADA. Tout litige fait d'abord l'objet d'une recherche de solution amiable pendant trente (30) jours ; à défaut, le Tribunal de commerce d'Abidjan est seul compétent.",

    `Signé électroniquement sur la Plateforme. Une copie signée reste disponible à tout moment, pour les Parties, dans l'échéancier du projet sur la Plateforme. Pour TCHolding-Immo : Mokou Joelle, Gérante. Pour le Client : **${clientLabel}**, signature précédée de la mention « Lu et approuvé ». Pour le Professionnel : **${artisanLabel}**, signature précédée de la mention « Lu et approuvé ».`,
  ];

  return paragraphs.join("\n\n");
}
