// Listes fixes utilisées dans les menus déroulants du site — jamais de
// saisie libre pour ces champs, afin de garder des données cohérentes et
// filtrables (recherche, mobilité, services).

export const COUNTRIES = [
  "Côte d'Ivoire",
  "Afghanistan", "Afrique du Sud", "Albanie", "Algérie", "Allemagne", "Andorre", "Angola",
  "Antigua-et-Barbuda", "Arabie saoudite", "Argentine", "Arménie", "Australie", "Autriche",
  "Azerbaïdjan", "Bahamas", "Bahreïn", "Bangladesh", "Barbade", "Belgique", "Belize", "Bénin",
  "Bhoutan", "Biélorussie", "Birmanie", "Bolivie", "Bosnie-Herzégovine", "Botswana", "Brésil",
  "Brunei", "Bulgarie", "Burkina Faso", "Burundi", "Cambodge", "Cameroun", "Canada",
  "Cap-Vert", "Chili", "Chine", "Chypre", "Colombie", "Comores", "Congo", "Congo (RDC)",
  "Corée du Nord", "Corée du Sud", "Costa Rica", "Croatie", "Cuba", "Danemark", "Djibouti",
  "Dominique", "Égypte", "Émirats arabes unis", "Équateur", "Érythrée", "Espagne", "Estonie",
  "Eswatini", "États-Unis", "Éthiopie", "Fidji", "Finlande", "France", "Gabon", "Gambie",
  "Géorgie", "Ghana", "Grèce", "Grenade", "Guatemala", "Guinée", "Guinée équatoriale",
  "Guinée-Bissau", "Guyana", "Haïti", "Honduras", "Hongrie", "Îles Marshall", "Îles Salomon",
  "Inde", "Indonésie", "Irak", "Iran", "Irlande", "Islande", "Israël", "Italie", "Jamaïque",
  "Japon", "Jordanie", "Kazakhstan", "Kenya", "Kirghizistan", "Kiribati", "Koweït", "Laos",
  "Lesotho", "Lettonie", "Liban", "Libéria", "Libye", "Liechtenstein", "Lituanie", "Luxembourg",
  "Macédoine du Nord", "Madagascar", "Malaisie", "Malawi", "Maldives", "Mali", "Malte", "Maroc",
  "Maurice", "Mauritanie", "Mexique", "Micronésie", "Moldavie", "Monaco", "Mongolie",
  "Monténégro", "Mozambique", "Namibie", "Nauru", "Népal", "Nicaragua", "Niger", "Nigeria",
  "Norvège", "Nouvelle-Zélande", "Oman", "Ouganda", "Ouzbékistan", "Pakistan", "Palaos",
  "Palestine", "Panama", "Papouasie-Nouvelle-Guinée", "Paraguay", "Pays-Bas", "Pérou",
  "Philippines", "Pologne", "Portugal", "Qatar", "République centrafricaine",
  "République dominicaine", "République tchèque", "Roumanie", "Royaume-Uni", "Russie",
  "Rwanda", "Saint-Kitts-et-Nevis", "Saint-Marin", "Saint-Vincent-et-les-Grenadines",
  "Sainte-Lucie", "Salvador", "Samoa", "Sao Tomé-et-Principe", "Sénégal", "Serbie",
  "Seychelles", "Sierra Leone", "Singapour", "Slovaquie", "Slovénie", "Somalie", "Soudan",
  "Soudan du Sud", "Sri Lanka", "Suède", "Suisse", "Suriname", "Syrie", "Tadjikistan",
  "Tanzanie", "Tchad", "Thaïlande", "Timor oriental", "Togo", "Tonga", "Trinité-et-Tobago",
  "Tunisie", "Turkménistan", "Turquie", "Tuvalu", "Ukraine", "Uruguay", "Vanuatu",
  "Vatican", "Venezuela", "Viêt Nam", "Yémen", "Zambie", "Zimbabwe",
];

export const CI_CITIES = [
  "Abidjan - Cocody",
  "Abidjan - Marcory",
  "Abidjan - Plateau",
  "Abidjan - Yopougon",
  "Abidjan - Treichville",
  "Abidjan - Koumassi",
  "Abidjan - Port-Bouët",
  "Abidjan - Attécoubé",
  "Abidjan - Adjamé",
  "Abidjan - Abobo",
  "Abidjan - Anyama",
  "Abidjan - Songon",
  "Abengourou", "Aboisso", "Adiaké", "Adzopé", "Afféry", "Agboville",
  "Agnibilékrou", "Agou", "Akoupé", "Alépé", "Anoumaba", "Arrah", "Assuéfry",
  "Ayamé", "Azaguié", "Bako", "Bangolo", "Bassawa", "Bédiala", "Béoumi",
  "Bettié", "Biankouma", "Bingerville", "Bin-Houyé", "Bloléquin", "Bocanda",
  "Bodokro", "Bondoukou", "Bongouanou", "Boniérédougou", "Bonon", "Bonoua",
  "Booko", "Borotou", "Botro", "Bouaflé", "Bouaké", "Bouna", "Boundiali",
  "Brobo", "Buyo", "Dabakala", "Dabou", "Daloa", "Danané", "Daoukro", "Diabo",
  "Dianra", "Diawala", "Didiévi", "Diégonéfla", "Dikodougou", "Dimbokro",
  "Dioulatièdougou", "Divo", "Djékanou", "Djibrosso", "Doropo", "Dualla",
  "Duékoué", "Ettrokro", "Facobly", "Ferkessédougou", "Foumbolo", "Fresco",
  "Fronan", "Gagnoa", "Gboguhé", "Gbon", "Gbonné", "Gohitafla", "Goulia",
  "Grabo", "Grand-Bassam", "Grand-Béréby", "Grand-Lahou", "Grand-Zattry",
  "Guéyo", "Guibéroua", "Guiembé", "Guintéguéla", "Guiglo", "Guitry", "Hiré",
  "Issia", "Jacqueville", "Kanakono", "Kani", "Kaniasso", "Karakoro",
  "Kasséré", "Katiola", "Kokumbo", "Kolia", "Komborodougou", "Kong",
  "Kongasso", "Koonan", "Korhogo", "Koro", "Kouassi-Datékro",
  "Kouassi-Kouassikro", "Kouibly", "Koumbala", "Kounahiri", "Koun-Fao",
  "Kouto", "Lakota", "Logoualé", "Madinani", "Maféré", "Man", "Mankono",
  "Massala", "Mayo", "M'Bahiakro", "M'Batto", "M'Bengué", "Méagui",
  "Minignan", "Morondo", "Napiéolédougou", "Nassian", "N'Djébonouan",
  "Niablé", "Niakaramandougou", "Niellé", "Niofoin", "Odienné",
  "Ouangolodougou", "Ouaninou", "Ouellé", "Oumé", "Ouragahio", "Prikro",
  "Rubino", "Saïoua", "Sakassou", "Samatiguila", "Sandégué", "Sangouiné",
  "San-Pédro", "Sarhala", "Sassandra", "Satama-Sokoro", "Satama-Sokoura",
  "Séguéla", "Séguélon", "Seydougou", "Sifié", "Sikensi", "Sinématiali",
  "Sinfra", "Sipilou", "Sirasso", "Soubré", "Taabo", "Tabou", "Tafiré",
  "Taï", "Tanda", "Téhini", "Tengréla", "Tiapoum", "Tiassalé", "Tiébissou",
  "Tiémé", "Tiémélékro", "Tié-N'Diékro", "Tiéningboué", "Tienko",
  "Tioroniaradougou", "Tortiya", "Touba", "Toulépleu", "Toumodi", "Transua",
  "Vavoua", "Worofla", "Yakassé-Attobrou", "Yamoussoukro", "Zikisso",
  "Zouan-Hounien", "Zoukougbeu", "Zuénoula",
].sort((a, b) => a.localeCompare(b, "fr"));

export const SENIOR_TRADES = ["Architecture", "Ingénieur génie civil", "Chef de chantier"];

// Appel de validation par étape : obligatoire uniquement pour Technicien
// BTP (bloque "Valider l'étape" tant qu'il n'a pas eu lieu) ; pour TOUS
// les autres métiers (maçon, chef de chantier, architecte...), la
// possibilité de passer l'appel reste affichée mais ne bloque jamais rien
// — le professionnel l'utilise s'il en a besoin, sinon il valide son
// étape normalement. L'appel se fait toujours via la plateforme (lien
// visio) : client et professionnel n'échangent jamais leurs coordonnées
// directement. Audio ou vidéo, c'est eux qui choisissent à chaque appel
// selon l'urgence/l'importance du sujet — ce n'est jamais fixé à l'avance
// par métier.
// Révisé le 08/12/2026 : "Technicien BTP" et "Chef de chantier" ont été
// fusionnés en un seul métier à la demande de Rose ("tous les techniciens
// enregistrés sont des chefs de chantier, il n'y a pas un autre rôle
// chef de chantier") — le nom conservé est "Chef de chantier" (celui qui
// a déjà un contrat professionnel signé). L'appel obligatoire à chaque
// étape, qui n'existait avant que pour "Technicien BTP", s'applique
// maintenant à "Chef de chantier".
export const MANDATORY_CALL_TRADES = ["Chef de chantier"];

// Contact d'un proche à l'inscription : demandé le 08/12/2026 — Rose ne
// veut plus ce champ pour les architectes et les ingénieurs ; seul le
// chef de chantier, qui va physiquement sur le chantier, en a besoin.
export const EMERGENCY_CONTACT_TRADES = ["Chef de chantier"];
export const CALL_TYPE_LABELS = { audio: "appel audio", video: "appel vidéo" };

// Topographe : le client ne définit qu'une seule échéance, payée en un
// seul virement, déclenché par l'envoi du document livré (vérifié
// automatiquement avant déblocage, cf. lib/documentReview.js).
// Tous les autres métiers (maçonnerie en tête) : minimum 5 échéances
// obligatoires, jamais un paiement en une seule fois.
export const SINGLE_INSTALLMENT_TRADES = {
  "Topographe": "ACD",
};
export const MIN_INSTALLMENTS_OTHER_TRADES = 5;

// Architecte et Ingénieur : plusieurs étapes bien réelles, TOUTES
// affichées (y compris celles pas encore atteintes, en pointillés) —
// pas un paiement unique. Seule la DERNIÈRE étape (le document final) est
// vérifiée automatiquement avant de débloquer SON paiement ; les étapes
// précédentes se valident et se paient normalement. Le nombre de
// versements (1, 2 ou 3 en général) et leur répartition se négocient
// avec le professionnel — pas de minimum imposé comme pour les autres
// métiers (DEFAULT_MILESTONES_BY_TRADE ci-dessous n'est qu'un point de
// départ).
export const FINAL_DOCUMENT_TRADES = {
  "Architecture": "Permis de Construire",
  "Ingénieur génie civil": "Étude de structure",
};

// Étapes types proposées par défaut dans l'échéancier (MilestoneBuilder),
// pour les métiers à plusieurs échéances — point de départ, toujours
// modifiable par le professionnel et le client selon les vraies étapes
// de leur projet (titres, pourcentages, ajout/suppression de lignes).
// Toutes les étapes sont affichées au client, pas seulement le document
// final : le but est aussi de lui faire comprendre le déroulé réel du
// métier.
export const DEFAULT_MILESTONES_BY_TRADE = {
  "Architecture": [
    { title: "Esquisse", percentage: "20" },
    { title: "Avant-projet sommaire (APS)", percentage: "25" },
    { title: "Avant-projet détaillé (APD)", percentage: "25" },
    { title: "Permis de Construire", percentage: "30" },
  ],
  "Ingénieur génie civil": [
    { title: "Plans de coffrage", percentage: "30" },
    { title: "Plans de ferraillage", percentage: "30" },
    { title: "Note de calcul", percentage: "20" },
    { title: "Étude de structure", percentage: "20" },
  ],
  "Maçonnerie": [
    { title: "Fondations terminées", percentage: "20" },
    { title: "Élévation des murs", percentage: "20" },
    { title: "Dalle / plancher coulé", percentage: "20" },
    { title: "Chaînage et poteaux terminés", percentage: "20" },
    { title: "Enduits et finitions maçonnerie", percentage: "20" },
  ],
  "Chef de chantier": [
    { title: "Préparation du chantier (terrassement, fouilles)", percentage: "10" },
    { title: "Fondations : coffrage et ferraillage", percentage: "15" },
    { title: "Montée des murs", percentage: "15" },
    { title: "Poteaux terminés", percentage: "10" },
    { title: "Chaînage terminé", percentage: "10" },
    { title: "Toiture terminée", percentage: "15" },
    { title: "Plomberie et électricité", percentage: "10" },
    { title: "Lissage et dallage", percentage: "10" },
    { title: "Finitions", percentage: "5" },
  ],
  "Géotechnicien": [
    { title: "Visite de terrain et repérage", percentage: "15" },
    { title: "Sondages et prélèvements", percentage: "25" },
    { title: "Essais de laboratoire", percentage: "20" },
    { title: "Rapport provisoire", percentage: "15" },
    { title: "Rapport géotechnique final", percentage: "25" },
  ],
  "Gros-œuvre": [
    { title: "Terrassement et fondations", percentage: "20" },
    { title: "Élévation des murs porteurs", percentage: "20" },
    { title: "Dalle / plancher coulé", percentage: "20" },
    { title: "Charpente et toiture posées", percentage: "25" },
    { title: "Finitions gros-œuvre", percentage: "15" },
  ],
  "Plomberie": [
    { title: "Évacuations et alimentation en attente (avant dalle)", percentage: "20" },
    { title: "Pose des canalisations", percentage: "25" },
    { title: "Installation sanitaires (WC, lavabos, douches)", percentage: "25" },
    { title: "Raccordement eau / chauffe-eau", percentage: "15" },
    { title: "Tests d'étanchéité et finitions", percentage: "15" },
  ],
  "Électricité": [
    { title: "Passage des gaines et câbles (avant enduits)", percentage: "25" },
    { title: "Pose du tableau électrique", percentage: "20" },
    { title: "Installation prises et interrupteurs", percentage: "20" },
    { title: "Pose des luminaires", percentage: "15" },
    { title: "Mise sous tension et tests de sécurité", percentage: "20" },
  ],
  "Menuiserie": [
    { title: "Prise de mesures et commande", percentage: "15" },
    { title: "Fabrication des menuiseries", percentage: "30" },
    { title: "Pose des portes et fenêtres", percentage: "30" },
    { title: "Ajustements et quincaillerie", percentage: "15" },
    { title: "Finitions et nettoyage", percentage: "10" },
  ],
  "Peinture": [
    { title: "Préparation des surfaces (ponçage, enduit)", percentage: "20" },
    { title: "Couche d'impression", percentage: "15" },
    { title: "Première couche de peinture", percentage: "30" },
    { title: "Deuxième couche / finitions", percentage: "25" },
    { title: "Nettoyage et retouches finales", percentage: "10" },
  ],
  "Carrelage": [
    { title: "Préparation du support", percentage: "15" },
    { title: "Pose du carrelage au sol", percentage: "35" },
    { title: "Pose du carrelage mural", percentage: "25" },
    { title: "Joints et finitions", percentage: "15" },
    { title: "Nettoyage et livraison", percentage: "10" },
  ],
  "Climatisation & Froid": [
    { title: "Étude et dimensionnement", percentage: "10" },
    { title: "Installation des unités extérieures", percentage: "25" },
    { title: "Installation des unités intérieures", percentage: "25" },
    { title: "Tirage des liaisons frigorifiques", percentage: "20" },
    { title: "Mise en service et tests", percentage: "20" },
  ],
  "Étanchéité": [
    { title: "Préparation et nettoyage du support", percentage: "15" },
    { title: "Pose de la sous-couche / primaire", percentage: "15" },
    { title: "Pose du revêtement d'étanchéité", percentage: "40" },
    { title: "Relevés et points singuliers", percentage: "15" },
    { title: "Test d'étanchéité (épreuve d'eau)", percentage: "15" },
  ],
  "Charpente": [
    { title: "Prise de mesures et fabrication", percentage: "20" },
    { title: "Traitement du bois (anti-termite, hydrofuge)", percentage: "10" },
    { title: "Pose de la charpente", percentage: "30" },
    { title: "Pose de la couverture (tôles / tuiles)", percentage: "25" },
    { title: "Finitions (rives, gouttières)", percentage: "15" },
  ],
  "Soudure & Métallerie": [
    { title: "Prise de mesures et conception", percentage: "15" },
    { title: "Fabrication en atelier", percentage: "30" },
    { title: "Pose et fixation sur site", percentage: "30" },
    { title: "Soudures et renforts finaux", percentage: "15" },
    { title: "Traitement anti-rouille et finitions", percentage: "10" },
  ],
  "Décoration": [
    { title: "Concept et choix des matériaux", percentage: "15" },
    { title: "Préparation des surfaces", percentage: "15" },
    { title: "Pose des éléments décoratifs", percentage: "35" },
    { title: "Mobilier et agencement", percentage: "20" },
    { title: "Finitions et mise en place finale", percentage: "15" },
  ],
  "Terrassement": [
    { title: "Installation de chantier et repérage", percentage: "10" },
    { title: "Décapage de la terre végétale", percentage: "20" },
    { title: "Fouilles et nivellement", percentage: "35" },
    { title: "Évacuation des déblais", percentage: "20" },
    { title: "Réglage final du terrain", percentage: "15" },
  ],
  "Second-œuvre": [
    { title: "Isolation (murs, combles)", percentage: "20" },
    { title: "Pose des cloisons", percentage: "25" },
    { title: "Plafonds et faux-plafonds", percentage: "20" },
    { title: "Revêtements de sols et murs", percentage: "20" },
    { title: "Finitions générales", percentage: "15" },
  ],
};

// Prestations précises, différentes d'un "métier" — ce ne sont pas des
// choses qu'on peut être de métier principal, mais des services précis
// qu'un professionnel peut proposer en plus de son cœur de métier.
export const SPECIALTY_SERVICES = [
  "Suivi de chantier",
  "Réalisation 3D",
  "Levé topographique / Bornage",
  "Plans d'architecte",
  "Étude de sol",
];

// Architecte, ingénieur et topographe : aucune restriction, ils peuvent
// cocher n'importe quelle prestation spécifique. Tous les autres métiers
// (chef de chantier, maçon, etc.) n'ont accès qu'au suivi de chantier —
// même logique descendante que pour les corps de métier (SENIOR_TRADES).
export const SPECIALTY_UNRESTRICTED_TRADES = ["Architecture", "Ingénieur génie civil", "Topographe"];

// Phases successives d'un chantier géré par un Chef de chantier (demande
// de Rose du 14/12/2026) : il commence toujours par celle choisie à la
// création du projet, et le client décide ensuite s'il continue avec le
// même professionnel pour la phase suivante, ou s'il s'arrête là.
export const PROJECT_PHASES = ["gros_oeuvre", "second_oeuvre", "finitions"];
export const PROJECT_PHASE_LABELS = {
  gros_oeuvre: "Gros œuvre",
  second_oeuvre: "Second œuvre",
  finitions: "Finitions",
};
export function nextProjectPhase(phase) {
  const i = PROJECT_PHASES.indexOf(phase);
  return i === -1 || i === PROJECT_PHASES.length - 1 ? null : PROJECT_PHASES[i + 1];
}

// Métiers pouvant assurer un suivi de chantier (échéancier d'exécution à
// part, cf. /execution-schedule) en plus de leur mission habituelle —
// prévu par leur contrat (article 4.2). Demande de Rose du 14/12/2026 :
// l'Ingénieur en bénéficie désormais comme l'Architecte.
export const SITE_SUPERVISION_TRADES = ["Architecture", "Ingénieur génie civil"];

export const CONSTRUCTION_SERVICES = [
  "Topographe",
  "Architecture",
  "Ingénieur génie civil",
  "Géotechnicien",
  "Chef de chantier",
  "Gros-œuvre",
  "Maçonnerie",
  "Plomberie",
  "Électricité",
  "Menuiserie",
  "Peinture",
  "Carrelage",
  "Climatisation & Froid",
  "Étanchéité",
  "Charpente",
  "Soudure & Métallerie",
  "Décoration",
  "Terrassement",
  "Second-œuvre",
  "Plâtrerie",
  "Serrurerie",
  "VRD (voirie et réseaux divers)",
  "Assainissement",
  "Énergie solaire",
];

// Exemple de description affiché dans le formulaire d'inscription
// professionnel, adapté au métier choisi (demande de Rose du
// 14/12/2026 : avant, le même exemple "Maçon depuis 8 ans..." était
// affiché quel que soit le métier). "default" sert de repli tant
// qu'aucun métier n'est encore sélectionné.
export const BIO_EXAMPLES = {
  default:
    "ex : Maçon depuis 8 ans, j'ai dirigé la construction de 12 villas à Abidjan et Bingerville, dont une maison à étage de 180m². Je travaille avec une équipe de 4 personnes et je livre toujours dans les délais convenus avec le client...",
  Topographe:
    "ex : Topographe depuis 6 ans, j'ai réalisé les relevés et bornages de plus de 40 terrains à Abidjan et dans l'intérieur du pays, pour des particuliers et des promoteurs. Je fournis des plans de bornage précis et je respecte toujours les délais convenus...",
  Architecture:
    "ex : Architecte depuis 10 ans, j'ai conçu et suivi plus de 20 projets de villas et d'immeubles à Abidjan, de l'esquisse au permis de construire. Je travaille en étroite collaboration avec le client à chaque étape et je livre des plans conformes aux normes en vigueur...",
  "Ingénieur génie civil":
    "ex : Ingénieur génie civil depuis 9 ans, j'ai réalisé les études de structure et de fondations de plus de 15 bâtiments résidentiels et commerciaux à Abidjan. Je fournis des notes de calcul détaillées et je m'assure que les travaux respectent les normes en vigueur...",
  Géotechnicien:
    "ex : Géotechnicien depuis 7 ans, j'ai réalisé les études de sol de plus de 25 chantiers à Abidjan et en périphérie. Je fournis des rapports précis sur la portance et les fondations adaptées à chaque terrain, dans les délais convenus avec le client...",
  "Chef de chantier":
    "ex : Chef de chantier depuis 12 ans, j'ai dirigé l'exécution de 15 villas et immeubles à Abidjan et Bingerville, du gros œuvre aux finitions. Je coordonne une équipe stable de professionnels et je livre toujours dans les délais convenus avec le client...",
  "Gros-œuvre":
    "ex : Entreprise de gros œuvre depuis 8 ans, j'ai réalisé les fondations et l'élévation de 12 villas et immeubles à Abidjan et Bingerville. Je travaille avec une équipe stable et je livre toujours dans les délais convenus avec le client...",
  Maçonnerie:
    "ex : Maçon depuis 8 ans, j'ai dirigé la construction de 12 villas à Abidjan et Bingerville, dont une maison à étage de 180m². Je travaille avec une équipe de 4 personnes et je livre toujours dans les délais convenus avec le client...",
  Plomberie:
    "ex : Plombier depuis 7 ans, j'ai réalisé l'installation sanitaire complète de plus de 20 villas et appartements à Abidjan. Je travaille avec du matériel de qualité et je livre toujours dans les délais convenus avec le client...",
  Électricité:
    "ex : Électricien depuis 8 ans, j'ai réalisé l'installation électrique complète de plus de 20 villas et immeubles à Abidjan, aux normes en vigueur. Je travaille avec une petite équipe et je livre toujours dans les délais convenus avec le client...",
  Menuiserie:
    "ex : Menuisier depuis 9 ans, j'ai réalisé les portes, fenêtres et aménagements en bois sur mesure de plus de 15 villas à Abidjan. Je travaille dans mon propre atelier et je livre toujours dans les délais convenus avec le client...",
  Peinture:
    "ex : Peintre en bâtiment depuis 6 ans, j'ai réalisé la peinture intérieure et extérieure de plus de 25 villas et appartements à Abidjan. Je travaille avec une équipe de 3 personnes et je livre toujours dans les délais convenus avec le client...",
  Carrelage:
    "ex : Carreleur depuis 7 ans, j'ai réalisé la pose de carrelage et de faïence dans plus de 20 villas et appartements à Abidjan, intérieur comme extérieur. Je travaille avec soin et je livre toujours dans les délais convenus avec le client...",
  "Climatisation & Froid":
    "ex : Technicien froid et climatisation depuis 8 ans, j'ai installé et entretenu les systèmes de climatisation de plus de 30 villas et bureaux à Abidjan. Je travaille avec du matériel de qualité et je livre toujours dans les délais convenus avec le client...",
  Étanchéité:
    "ex : Spécialiste en étanchéité depuis 7 ans, j'ai traité les terrasses et toitures de plus de 20 villas et immeubles à Abidjan contre les infiltrations. Je travaille avec des produits de qualité et je livre toujours dans les délais convenus avec le client...",
  Charpente:
    "ex : Charpentier depuis 9 ans, j'ai réalisé la charpente et la couverture de plus de 15 villas à Abidjan et Bingerville. Je travaille avec une équipe de 3 personnes et je livre toujours dans les délais convenus avec le client...",
  "Soudure & Métallerie":
    "ex : Soudeur métallier depuis 8 ans, j'ai réalisé les portails, grilles et ferronneries de plus de 25 villas à Abidjan. Je travaille dans mon propre atelier et je livre toujours dans les délais convenus avec le client...",
  Décoration:
    "ex : Décorateur d'intérieur depuis 6 ans, j'ai réalisé l'aménagement et la décoration de plus de 15 villas et appartements à Abidjan. Je travaille en étroite collaboration avec le client et je livre toujours dans les délais convenus...",
  Terrassement:
    "ex : Entreprise de terrassement depuis 9 ans, j'ai réalisé la préparation de plus de 20 terrains à Abidjan et en périphérie, du décapage au nivellement. Je dispose de mon propre matériel et je livre toujours dans les délais convenus avec le client...",
  "Second-œuvre":
    "ex : Entreprise de second œuvre depuis 8 ans, j'ai réalisé les travaux de cloisonnement, plomberie et électricité de plus de 15 villas à Abidjan. Je coordonne une équipe stable et je livre toujours dans les délais convenus avec le client...",
  Plâtrerie:
    "ex : Plâtrier depuis 7 ans, j'ai réalisé les faux plafonds et finitions en plâtre de plus de 20 villas et appartements à Abidjan. Je travaille avec soin et je livre toujours dans les délais convenus avec le client...",
  Serrurerie:
    "ex : Serrurier depuis 8 ans, j'ai réalisé l'installation de portes, serrures et dispositifs de sécurité de plus de 25 villas et bureaux à Abidjan. Je travaille avec du matériel de qualité et je livre toujours dans les délais convenus avec le client...",
  "VRD (voirie et réseaux divers)":
    "ex : Entreprise VRD depuis 10 ans, j'ai réalisé les voiries, réseaux d'eau et d'assainissement de plus de 10 lotissements à Abidjan et en périphérie. Je dispose de mon propre matériel et je livre toujours dans les délais convenus avec le client...",
  Assainissement:
    "ex : Spécialiste assainissement depuis 8 ans, j'ai réalisé les fosses septiques et systèmes d'évacuation de plus de 25 villas à Abidjan et en périphérie. Je travaille avec soin et je livre toujours dans les délais convenus avec le client...",
  "Énergie solaire":
    "ex : Installateur solaire depuis 6 ans, j'ai réalisé l'installation de systèmes photovoltaïques et de chauffe-eau solaires sur plus de 20 villas à Abidjan. Je travaille avec du matériel de qualité et je livre toujours dans les délais convenus avec le client...",
};

// Métiers à part entière sur la plateforme (chacun a ses propres
// professionnels inscrits) — à ne jamais proposer comme "service" qu'un
// architecte, un ingénieur ou un chef de chantier dirait maîtriser en plus
// de son métier. Les corps de métier d'exécution (maçonnerie, plomberie,
// électricité...) restent eux de vrais services qu'un professionnel senior
// peut coordonner avec sa propre équipe. Révisé le 08/12/2026, suite à la
// remarque de Rose : "topographe, géotechnicien, maçon, technicien BTP...
// ce sont des métiers, pas des services" (Technicien BTP a depuis été
// fusionné avec Chef de chantier, cf. MANDATORY_CALL_TRADES ci-dessus).
export const NON_SERVICE_TRADES = [
  "Topographe",
  "Architecture",
  "Ingénieur génie civil",
  "Géotechnicien",
  "Chef de chantier",
];

export const HOUSE_TYPES = [
  "Studio",
  "Appartement",
  "Villa",
  "Duplex",
  "Immeuble",
  "Bureau / Local commercial",
  "Autre",
];

export const RECOMMENDATION_OPTIONS = [
  { value: "top3", label: "3 recommandations de notre part" },
  { value: "all", label: "Toute la liste" },
];

export const MOBILE_MONEY_OPERATORS = [
  "Wave",
  "MTN Mobile Money",
  "Orange Money",
  "Moov Money",
];

export const ID_DOCUMENT_TYPES = [
  "Carte Nationale d'Identité (CNI)",
  "Passeport",
  "Attestation d'identité",
  "Autre",
];

// TEMPORAIRE (Rose, 2026-12-04) : le temps de finir ses propres
// procédures de vérification, un professionnel peut créer son compte et
// remplir tout son profil (y compris sa position/adresse, une donnée non
// sensible), mais pas encore enregistrer ses documents et données
// sensibles : pièce d'identité, attestation d'inscription à
// l'Ordre/qualification professionnelle, assurance responsabilité civile
// pro, NCC/RCCM (données d'entreprise), compte bancaire. Les champs
// restent visibles mais GRISÉS (disabled) : impossible d'y saisir quoi
// que ce soit tant que c'est à true.
// IMPORTANT — quand Rose dit que ses procédures sont terminées :
//   1. Repasser ce flag à false.
//   2. Appeler notifySensitiveDataUnlocked() (lib/notifications.js) pour
//      prévenir automatiquement tous les pros par push qu'ils peuvent
//      maintenant compléter ces champs.
export const SENSITIVE_PROFILE_DATA_DISABLED = true;

// Nombre max de photos/vidéos de réalisation par artisan — partagé entre
// l'action serveur (contrôle final) et la page (pour ne pas uploader des
// fichiers qui seront de toute façon refusés une fois le quota atteint).
export const MAX_REALISATION_PHOTOS = 5;

export const DAYS_OF_WEEK = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
];
