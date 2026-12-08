// Logique du simulateur "Trouver ma démarche" (ConstructionWizard) : les
// questions, l'arbre de décision et la feuille de route qui en résulte.
// Partagée entre le composant client (affichage) et le générateur de
// rapport PDF (lib/wizardReportPdf.js), pour ne jamais avoir deux
// versions de la même logique qui pourraient diverger.

export const STEPS = {
  loti: {
    question: "Votre terrain est-il loti ?",
    options: [
      { value: "oui", label: "Oui, il est dans un lotissement reconnu" },
      { value: "non", label: "Non, il n'est pas loti" },
    ],
    next: (value) => (value === "non" ? "decline" : "titre"),
  },
  titre: {
    question: "Quel type de titre avez-vous sur ce terrain ?",
    options: [
      { value: "provisoire", label: "Un titre provisoire (attestation villageoise, lettre d'attribution...)" },
      { value: "permanent", label: "Un titre permanent (ACD ou Titre Foncier)" },
    ],
    next: () => "construction",
  },
  construction: {
    question: "Que souhaitez-vous construire ?",
    options: [
      { value: "plain-pied", label: "Une maison de plain-pied (R+0)" },
      { value: "r1", label: "Une maison à étage (duplex R+1)" },
      { value: "grand", label: "Un grand bâtiment (immeuble R+2 ou plus, sous-sol, local commercial)" },
    ],
    next: () => "result",
  },
};

export const FIRST_STEP = "loti";

// Nom de métier à utiliser dans un lien "Voir..." (accord et article
// inclus), pour ne jamais répéter le nom du professionnel à la fois dans
// le titre de l'étape et dans le lien qui suit.
export const PROFESSIONAL_LABEL = {
  Architecture: "l'architecte",
  "Ingénieur génie civil": "l'ingénieur",
  Topographe: "le géomètre-topographe",
  "Technicien BTP": "le technicien BTP",
};

// Construit la feuille de route complète. Une étape = un seul
// professionnel. "title" est l'action à faire (contacter/trouver le
// professionnel), et "text" explique en une ou deux phrases maximum ce
// que signifie cette étape et ce que fait le professionnel — le tout
// condensé en un seul endroit, pour que la feuille de route reste simple
// et aérée à lire (cf. demande de Rose du 2026-12-08).
export function buildRoadmap(answers) {
  const steps = [];

  if (answers.titre === "provisoire") {
    steps.push({
      title: "Contacter le géomètre-topographe",
      text: "Il borne votre terrain, monte le dossier technique et le dépose auprès de l'État, pour transformer votre titre provisoire en titre permanent (ACD).",
      professional: { trade: "Topographe" },
    });
  }

  if (answers.construction === "plain-pied") {
    steps.push({
      title: "Contacter l'architecte",
      text: "Il dessine les plans réglementaires de votre maison, dépose le dossier de Permis de Construire en votre nom, et vous remet le permis obtenu sur TCHolding-Immo.",
      professional: { trade: "Architecture" },
    });
  } else if (answers.construction === "r1") {
    steps.push({
      title: "Contacter l'architecte",
      text: "Il dessine les plans réglementaires de votre maison, dépose le dossier de Permis de Construire en votre nom, et vous remet le permis obtenu sur TCHolding-Immo.",
      professional: { trade: "Architecture" },
    });
    steps.push({
      title: "Trouver l'ingénieur pour les calculs de structure",
      text: "Dès qu'il y a un étage, il calcule la solidité des fondations et des piliers pour qu'ils tiennent la charge.",
      professional: { trade: "Ingénieur génie civil" },
    });
  } else if (answers.construction === "grand") {
    steps.push({
      title: "Contacter l'architecte",
      text: "Il dessine les plans réglementaires de votre bâtiment, dépose le dossier de Permis de Construire en votre nom, et vous remet le permis obtenu sur TCHolding-Immo.",
      professional: { trade: "Architecture" },
    });
    steps.push({
      title: "Trouver l'ingénieur pour l'étude du sol et de la structure",
      text: "Il étudie la résistance du sol et calcule la solidité de l'ensemble du bâtiment (béton, ferraillage).",
      professional: { trade: "Ingénieur génie civil" },
    });
  }

  steps.push({
    title: "Contacter un technicien BTP pour suivre le chantier",
    text: "Il trouve et coordonne les maçons et les autres corps de métier, et supervise le chantier jusqu'à la livraison de votre maison.",
    professional: { trade: "Technicien BTP" },
  });

  return steps;
}
