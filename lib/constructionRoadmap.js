// Logique du simulateur "Trouver ma démarche" (ConstructionWizard) : les
// questions, l'arbre de décision et la feuille de route qui en résulte.
// Partagée entre le composant client (affichage) et la route d'envoi du
// rapport détaillé par e-mail (lib/wizardReportEmail.js), pour ne jamais
// avoir deux versions de la même logique qui pourraient diverger.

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

// Nom de métier à utiliser dans une question "Que fait... ?" (accord et
// article inclus), pour ne jamais répéter le nom du professionnel à la
// fois dans le texte de l'étape et dans sa propre explication.
export const PROFESSIONAL_LABEL = {
  Architecture: "l'architecte",
  "Ingénieur génie civil": "l'ingénieur",
  Topographe: "le géomètre-topographe",
  "Technicien BTP": "le technicien BTP",
};

// Construit la feuille de route complète. Une étape = un seul
// professionnel. "text" décrit ce qui se passe à cette étape (simplement,
// sans jargon ni rassurance inutile), et "professional.note" décrit ce que
// fait ce professionnel — jamais les deux à la fois, pour ne pas répéter.
export function buildRoadmap(answers) {
  const steps = [];

  if (answers.titre === "provisoire") {
    steps.push({
      title: "Obtenir un titre permanent (ACD)",
      text: "Transformation du titre provisoire en titre permanent, nécessaire pour la suite des démarches.",
      professional: {
        trade: "Topographe",
        note: "Borne le terrain, monte le dossier technique et le dépose auprès de l'État. Ses honoraires se discutent directement avec lui.",
      },
    });
  }

  if (answers.construction === "plain-pied") {
    steps.push({
      title: "Concevoir les plans et déposer le Permis de Construire",
      text: "Dessin des plans de la maison, puis dépôt du dossier de Permis de Construire auprès de l'État.",
      professional: {
        trade: "Architecture",
        note: "Dessine les plans réglementaires de la maison, dépose le dossier en votre nom, et remet le Permis de Construire obtenu sur TCHolding-Immo.",
      },
    });
  } else if (answers.construction === "r1") {
    steps.push({
      title: "Concevoir les plans et déposer le Permis de Construire",
      text: "Dessin des plans de la maison, puis dépôt du dossier de Permis de Construire auprès de l'État.",
      professional: {
        trade: "Architecture",
        note: "Dessine les plans réglementaires, dépose le dossier en votre nom, et remet le Permis de Construire obtenu sur TCHolding-Immo.",
      },
    });
    steps.push({
      title: "Calculer la solidité de la structure",
      text: "Dès qu'il y a un étage, les fondations et les piliers doivent être calculés pour tenir la charge.",
      professional: {
        trade: "Ingénieur génie civil",
        note: "Calcule la solidité de la structure (fondations, piliers, béton, ferraillage) pour l'étage.",
      },
    });
  } else if (answers.construction === "grand") {
    steps.push({
      title: "Concevoir les plans et déposer le Permis de Construire",
      text: "Dessin des plans du bâtiment, puis dépôt du dossier de Permis de Construire auprès de l'État.",
      professional: {
        trade: "Architecture",
        note: "Dessine les plans réglementaires, dépose le dossier en votre nom, et remet le Permis de Construire obtenu sur TCHolding-Immo.",
      },
    });
    steps.push({
      title: "Étudier le sol et calculer la structure",
      text: "Un bâtiment de plusieurs étages demande une étude technique du sol et de la solidité de l'ensemble.",
      professional: {
        trade: "Ingénieur génie civil",
        note: "Calcule la résistance du sol et la solidité de la structure (béton, ferraillage).",
      },
    });
  }

  steps.push({
    title: "Trouver un technicien BTP pour la construction",
    text: "Prise en charge de la construction de la maison, du démarrage du chantier jusqu'à la livraison.",
    professional: {
      trade: "Technicien BTP",
      note: "Trouve et coordonne les maçons et autres corps de métier nécessaires, et supervise le chantier jusqu'à la livraison.",
    },
  });

  return steps;
}
