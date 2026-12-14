// Contenu légal "source unique" des contrats de partenariat professionnel
// / plateforme (architecte, ingénieur, chef de chantier), signés par le
// professionnel avant la création de son compte, via un lien
// d'invitation. Garder ce fichier synchronisé avec la dernière version
// que Rose fournit (Contrat_<Métier>_TCHolding-Immo) — ne jamais
// improviser un texte différent de celui qu'elle a validé. Chaque
// paragraphe peut contenir du gras au format **texte**.
//
// Synchronisé le 14/12/2026 sur les derniers fichiers de Rose :
// Contrat_Architecte_TCHolding-Immo_VersionB_v5.pdf,
// Contrat_Chef_de_chantier_TCHolding-Immo_v1.pdf,
// Contrat_Ingenieur_TCHolding-Immo_v3.pdf. Le formulaire d'origine
// (champs à remplir : cabinet, adresse, diplôme...) reste adapté en un
// seul champ dynamique (le nom complet), comme déjà fait avant cette
// synchronisation — seul le contenu des articles a été mis à jour.
//
// Ajout du 14/12/2026 (demande de Rose) : dans l'Article 8 — Obligations
// des Parties de chacun des trois contrats, le professionnel s'engage à
// répondre à toute demande ou message d'un client sous quarante-huit
// (48) heures.

const COMMON_INTRO = (role) =>
  `TCHolding-Immo exploite la plateforme tcholding-immo.com, qui met en relation des particuliers, notamment de la diaspora, avec des professionnels indépendants de la construction en Côte d'Ivoire. Le client reste maître de son projet.`;

function architectureParagraphs(fullName) {
  return [
    "**CONTRAT DE PARTENARIAT**",
    "**Architecte — Plateforme TCHolding-Immo**",
    "**DOCUMENT CONFIDENTIEL**",
    `Entre les soussignés TCHolding-Immo, SARLU en cours de constitution, dont le siège sera situé à Abidjan, Cocody Riviera 2, représentée par Mokou Joelle, en qualité de Gérante (« la Plateforme »), et l'architecte identifié ci-dessous, exerçant à titre indépendant ou au sein d'un cabinet, ci-après « l'Architecte » : **${fullName}**. Ensemble « les Parties ». Il a été convenu ce qui suit :`,
    "**Article 1 — Objet**",
    `${COMMON_INTRO()} Le présent contrat fixe les conditions de référencement, d'exercice et de rémunération de l'Architecte sur la Plateforme, qui agit uniquement comme intermédiaire technique, et non comme maître d'ouvrage, maître d'œuvre ou coordinatrice de chantier. Les CGU de la Plateforme s'appliquent en complément ; le présent contrat prévaut en cas de contradiction.`,
    "**Article 2 — Statut d'indépendant**",
    "L'Architecte exerce en professionnel indépendant, sans lien de subordination avec la Plateforme. Il fixe librement ses honoraires, négocie librement ses missions avec le client et peut refuser toute demande. Il est seul responsable de ses obligations fiscales, sociales et ordinales (article 6.5).",
    "**Article 3 — Conditions d'accès**",
    "Les pièces suivantes sont demandées à l'Architecte à l'ouverture de la Plateforme. Par la signature du présent contrat, il s'engage à les fournir à première demande ; son compte est activé après leur vérification :\n- une **pièce d'identité** en cours de validité\n- l'**attestation d'inscription** à l'Ordre des Architectes de Côte d'Ivoire\n- un **numéro Mobile Money** (Wave, MTN ou Orange) ou un compte bancaire à son nom, pour le versement de ses honoraires\n- un **portfolio** d'au moins cinq réalisations",
    "L'Architecte communique son numéro de compte contribuable (NCC) s'il en dispose. L'attestation d'inscription est renouvelée chaque année ; l'Architecte exerçant en société fournit aussi le numéro RCCM de celle-ci. L'assurance responsabilité civile professionnelle est exigée avant la première mission avec un client, et non à l'inscription (article 7).",
    "L'Architecte signale tout changement ; toute pièce fausse ou périmée entraîne la suspension immédiate du compte. L'inscription est gratuite (article 6.3).",
    "**Article 4 — Missions**",
    "**4.1 Étendue des missions.** L'Architecte peut réaliser via la Plateforme toute mission relevant de sa compétence professionnelle, notamment, sans que cette liste soit limitative : étude du besoin, esquisse, avant-projets, dossier de permis de construire, plans d'exécution, assistance au client et suivi de chantier. Le contenu de chaque mission est librement convenu avec le client et précisé dans le contrat tripartite (article 5).",
    "**4.2 Suivi de chantier.** Lorsqu'il assure le suivi d'un chantier, l'Architecte : inscrit sur la Plateforme, avant leur intervention, les professionnels clés qu'il mobilise (ingénieurs, techniciens, géomètres, autres architectes), à des fins de traçabilité. Il les représente auprès du client et répond de leur travail ; fait transiter par la Plateforme, sans exception, tous les paiements liés au chantier : honoraires, travaux, achats de matériel et rémunération des intervenants. Tout paiement ou arrangement financier hors Plateforme constitue une violation de l'article 9 ; peut convenir avec le client, ou son représentant, de rencontres en personne, déclarées au préalable sur la Plateforme (date, objet, identité du représentant le cas échéant). Ces rencontres ne dispensent pas de faire transiter les paiements par la Plateforme.",
    "**Article 5 — Contrat tripartite**",
    "Chaque mission fait l'objet, avant son démarrage, d'un contrat tripartite entre le client, l'Architecte et la Plateforme. Son contenu varie selon le service : il précise les prestations convenues et les responsabilités de chacun et, en cas de suivi de chantier, l'assurance tous risques chantier. Pour la mission qu'il régit, il prévaut sur le présent contrat.",
    "**Article 6 — Paiement et commission**",
    "**6.1 Paiement des livrables.** Les livrables de l'Architecte sont réglés via la Plateforme, selon un mécanisme de sécurisation des paiements : le client règle le montant convenu pour accéder au livrable déposé, et les fonds sont versés à l'Architecte, commission déduite, après validation du livrable par le client ou à l'expiration du délai de validation fixé par la Plateforme. Les modalités de ce mécanisme, notamment la conservation des fonds, les délais de validation et de mise en paiement, sont définies par la Plateforme et peuvent évoluer, en particulier selon les conditions de ses prestataires de paiement. L'Architecte est informé de toute évolution.",
    "**6.2 Acompte et échéancier.** L'acompte et l'échéancier éventuels sont librement convenus entre le client et l'Architecte, enregistrés sur la Plateforme et modifiables d'un commun accord selon l'avancement. Ce qui est enregistré sur la Plateforme fait foi et s'impose aux parties.",
    "**6.3 Commission.** La Plateforme prélève sur les honoraires de l'Architecte une commission de six pour cent (6 %), portée à sept pour cent (7 %) sur le premier contrat au titre des frais d'inscription. Elle inclut les frais de transaction : aucun autre frais n'est prélevé sur les honoraires des missions, sous réserve des retenues légales (article 6.5). L'Architecte peut proposer aux clients une consultation préalable par appel audio ou vidéo, notamment pour un devis ou des renseignements, gratuite ou payante à un prix qu'il fixe librement. Sur les consultations payantes, la Plateforme prélève un pour cent (1 %), majoré des frais de transaction du prestataire de paiement. La Plateforme peut modifier ses commissions et frais. Toute modification est notifiée à l'Architecte au moins sept (7) jours avant son entrée en vigueur et ne s'applique pas aux missions déjà engagées.",
    "**6.4 Frais administratifs et achats de matériel.** Les frais administratifs officiels (notamment permis de construire, arrêté de concession définitive, certificat d'urbanisme) et les fonds d'achat de matériel transitent par la Plateforme, sans commission, avec les seuls frais de transaction. Les fonds de matériel restent distincts des honoraires.",
    "**6.5 Obligations fiscales et sociales.** L'Architecte est seul responsable de ses impôts, taxes et cotisations. Toute retenue à la source légalement exigible est prélevée sur sa part et reversée à l'administration. Il rembourse intégralement la Plateforme de toute réclamation, pénalité ou intérêt lié à sa situation fiscale ou sociale.",
    "**Article 7 — Assurances et responsabilités**",
    "Avant le début de toute mission avec un client, l'Architecte justifie d'une assurance responsabilité civile professionnelle couvrant ses missions de conception, puis la maintient pendant toute la mission. À défaut, la mission ne peut pas commencer. Pour ces missions, jusqu'au dossier de permis de construire, sa responsabilité est limitée à ses plans et documents : elle ne s'étend pas à l'exécution des travaux, ni à une mauvaise lecture de ses plans par les intervenants du chantier.",
    "En cas de suivi de chantier, il justifie en outre de l'assurance tous risques chantier ; sa responsabilité s'étend alors au suivi, dans les limites du contrat tripartite. La Plateforme ne répond ni de la qualité des plans, ni de l'exécution des travaux, ni des litiges d'ordre technique entre le client et l'Architecte. Elle peut proposer une médiation amiable.",
    "**Article 8 — Obligations des Parties**",
    "L'Architecte organise et négocie librement ses échanges avec le client. Il s'engage à respecter les règles de l'art, les normes en vigueur et la déontologie de l'Ordre ; signer lui-même ses plans avec son propre numéro d'inscription (il répond seul de tout usage de sa signature ou de son numéro par un tiers) ; respecter les délais et échéances enregistrés sur la Plateforme et informer le client de tout retard ; répondre à toute demande ou message d'un client dans un délai de quarante-huit (48) heures ; centraliser sur la Plateforme ses échanges, devis, livrables et paiements avec les clients qui en sont issus, y compris pour le chantier, sous réserve des rencontres déclarées (article 4.2) ; maintenir à jour son inscription à l'Ordre et son assurance.",
    "La Plateforme s'engage à rendre visible le profil de l'Architecte, à fournir les outils nécessaires à la réalisation des missions, à sécuriser les paiements selon les modalités en vigueur, et à notifier toute modification des présentes conditions dans un délai raisonnable.",
    "**Article 9 — Non-contournement**",
    "Pendant la durée du contrat et deux (2) ans après le dernier échange avec un client rencontré via la Plateforme, l'Architecte s'interdit, pour lui-même et pour les professionnels qu'il inscrit, d'échanger avec ce client hors Plateforme, sous réserve des rencontres déclarées (article 4.2), et de conclure directement avec lui toute mission. Toute violation entraîne la suspension du compte et le paiement d'une indemnité forfaitaire de vingt pour cent (20 %) du montant de la mission concernée, sans préjudice de tout autre recours.",
    "**Article 10 — Propriété intellectuelle**",
    "L'Architecte reste auteur de ses plans. Le client peut les utiliser pour son seul projet, une fois la mission payée et validée. L'Architecte autorise la Plateforme à afficher son nom, sa photo et des visuels de son portfolio à des fins de promotion ; il peut retirer cette autorisation à tout moment.",
    "**Article 11 — Confidentialité et transcription des échanges**",
    "Le présent contrat est confidentiel. L'Architecte s'interdit de le communiquer, en tout ou partie, aux clients ou à tout tiers, sauf obligation légale ou à ses propres conseils tenus au secret professionnel. L'Architecte garde confidentielles les informations des clients (identité, terrain, budget, documents fonciers) et ne les utilise que pour la mission. Les Parties respectent la réglementation ivoirienne sur les données personnelles.",
    "Les échanges par appel audio ou vidéo sur la Plateforme sont transcrits automatiquement par une intelligence artificielle, ce dont les participants sont informés. Cette transcription est une condition d'accès aux services : l'Architecte y consent expressément en signant le présent contrat. Elle sert de trace écrite, de preuve en cas de litige et de contrôle des règles de la Plateforme. Les transcriptions sont conservées pendant la collaboration, puis remises à chaque intervenant, pour les échanges auxquels il a participé, dans le dossier de fin de projet ; la Plateforme en garde une archive deux (2) ans à des fins de preuve, puis la supprime. L'Architecte dispose des droits d'accès, de rectification et d'opposition prévus par la loi n° 2013-450 du 19 juin 2013.",
    "**Article 12 — Évaluation, suspension et résiliation**",
    "Après chaque mission, le client peut évaluer l'Architecte ; les évaluations sont visibles sur son profil.",
    "Après un avertissement écrit resté sans effet, la Plateforme peut suspendre le compte en cas de manquement de l'Architecte à ses obligations, notamment en cas d'évaluations répétées insuffisantes, de retards répétés, ou d'inscription à l'Ordre ou d'assurance expirée. La suspension est immédiate en cas de fraude, de faux document ou de manquement à l'article 9. Chaque Partie peut résilier le contrat par écrit avec un préavis de trente (30) jours. Les missions en cours sont menées à terme et réglées selon l'article 6.",
    "**Article 13 — Prise d'effet et durée**",
    "Le contrat prend effet à l'immatriculation de TCHolding-Immo au RCCM, notifiée par écrit à l'Architecte ; la société reprendra alors les présents engagements, conformément à l'Acte uniforme OHADA relatif au droit des sociétés commerciales et du GIE. Il est conclu pour un (1) an, renouvelable par tacite reconduction, sauf résiliation.",
    "**Article 14 — Droit applicable et litiges**",
    "Le contrat est soumis au droit ivoirien et aux Actes uniformes OHADA. Tout litige fait d'abord l'objet d'une recherche de solution amiable pendant trente (30) jours ; à défaut, le Tribunal de commerce d'Abidjan est seul compétent.",
    `Signé électroniquement sur la Plateforme. Une copie signée au format PDF est adressée par courriel à contact@tcholding-immo.com et une autre à l'Architecte. Pour TCHolding-Immo : Mokou Joelle, Gérante. Pour l'Architecte : **${fullName}**, signature précédée de la mention « Lu et approuvé ».`,
  ];
}

function ingenieurParagraphs(fullName) {
  return [
    "**CONTRAT DE PARTENARIAT**",
    "**Ingénieur — Plateforme TCHolding-Immo**",
    "**DOCUMENT CONFIDENTIEL**",
    `Entre les soussignés TCHolding-Immo, société à responsabilité limitée unipersonnelle (SARLU) en cours de constitution, dont le siège sera situé à Cocody Riviera 2, Abidjan, représentée par Mokou Joelle, en qualité de Gérante (« la Plateforme »), et **${fullName}**, exerçant à titre indépendant ou pour un bureau d'études, ci-après « l'Ingénieur ». Ensemble « les Parties ». Il a été convenu ce qui suit :`,
    "**Article 1 — Objet**",
    `${COMMON_INTRO()} Le présent contrat fixe les conditions de référencement, d'exercice et de rémunération de l'Ingénieur sur la Plateforme, qui agit uniquement comme intermédiaire technique, et non comme maître d'ouvrage, maître d'œuvre ou coordinatrice de chantier. Les CGU de la Plateforme s'appliquent en complément ; le présent contrat prévaut en cas de contradiction.`,
    "**Article 2 — Statut d'indépendant**",
    "L'Ingénieur exerce en professionnel indépendant, sans lien de subordination avec la Plateforme. Il fixe librement ses honoraires, négocie librement ses missions avec le client et peut refuser toute demande.",
    "**Article 3 — Conditions d'accès**",
    "Le compte de l'Ingénieur est activé après vérification des pièces obligatoires suivantes :\n- une **pièce d'identité** en cours de validité\n- la copie de son **diplôme d'ingénieur**\n- un **numéro Mobile Money** (Wave, MTN ou Orange) à son nom\n- un **portfolio** d'au moins deux réalisations (études ou notes de calcul)",
    "Le présent contrat peut être signé avant l'ouverture de la Plateforme ; il s'applique alors au compte de l'Ingénieur dès cette ouverture. En le signant, l'Ingénieur s'engage à transmettre, à l'ouverture de son compte, les pièces ci-dessus et tout autre document qui lui sera demandé. L'Ingénieur communique son numéro de compte contribuable (NCC) s'il en dispose, et le numéro RCCM de sa société s'il exerce en société ou en bureau d'études.",
    "L'Ingénieur peut s'inscrire sans attestation d'assurance responsabilité civile professionnelle. Il la fournit toutefois avant de débuter toute mission avec un client : aucune mission ne peut démarrer sans elle. Cette attestation est ensuite renouvelée chaque année. L'Ingénieur signale tout changement ; toute pièce fausse ou périmée entraîne la suspension immédiate du compte. L'inscription est gratuite ; les frais d'inscription sont prélevés sur le premier contrat (article 6.3).",
    "**Article 4 — Missions**",
    "**4.1 Étendue des missions.** L'Ingénieur réalise via la Plateforme les études et documents techniques dont le client a besoin, notamment, sans que cette liste soit limitative : études de structure et de fondations, notes de calcul, plans de coffrage et de ferraillage, études de réseaux, métrés et devis quantitatifs, diagnostic de bâtiments existants.",
    "**4.2 Suivi de chantier.** L'Ingénieur n'est pas tenu de déclarer les personnes qu'il consulte pour ses études. À titre exceptionnel, à la demande du client et si le contrat tripartite le prévoit, il peut assurer le suivi d'un chantier. Dans ce cas, il : inscrit sur la Plateforme, avant leur intervention, les professionnels clés qu'il mobilise sur le chantier (techniciens, géomètres, autres ingénieurs), pour la traçabilité des intervenants et de leurs responsabilités. Ces professionnels acceptent les CGU et sont soumis à l'article 9 ; fait transiter par la Plateforme, sans exception, tous les paiements liés au chantier : honoraires, travaux, achats de matériel et rémunération des intervenants. Tout paiement ou arrangement financier hors Plateforme constitue une violation de l'article 9 ; peut convenir avec le client, ou son représentant, de rencontres en personne, déclarées au préalable sur la Plateforme (date, objet, identité du représentant le cas échéant).",
    "**Article 5 — Contrat tripartite**",
    "Chaque mission fait l'objet, avant son démarrage, d'un contrat tripartite entre le client, l'Ingénieur et la Plateforme. Son contenu varie selon le service : il précise les prestations convenues et les responsabilités de chacun et, en cas de suivi de chantier, l'assurance tous risques chantier. Pour la mission qu'il régit, il prévaut sur le présent contrat.",
    "**Article 6 — Paiement et commission**",
    "**6.1 Paiement des livrables.** 1. L'Ingénieur dépose le livrable ; le client en est informé sans pouvoir le consulter. 2. Le client verse le montant convenu, conservé par la Plateforme jusqu'à validation. 3. Le client accède alors au document en consultation seule et le valide sous vingt-quatre (24) heures ; à défaut, le document est réputé validé. Dès validation, le client peut télécharger le document et les fonds sont versés à l'Ingénieur par Mobile Money, commission déduite. La Plateforme peut modifier à tout moment ces modalités de paiement ; elle en informe l'Ingénieur.",
    "**6.2 Acompte et échéancier.** L'acompte et l'échéancier éventuels sont librement convenus entre le client et l'Ingénieur, enregistrés sur la Plateforme et modifiables d'un commun accord selon l'avancement. Ce qui est enregistré sur la Plateforme fait foi et s'impose aux parties.",
    "**6.3 Commission.** La Plateforme prélève sur les honoraires versés à l'Ingénieur une commission de six pour cent (6 %), portée à sept pour cent (7 %) sur le premier contrat, dont un pour cent (1 %) au titre des frais d'inscription. Cette commission inclut les frais de transaction du prestataire de paiement : aucun autre frais n'est prélevé sur les honoraires de l'Ingénieur, sous réserve des retenues légales prévues à l'article 6.5 et des échanges préalables prévus à l'article 6.6. La Plateforme peut modifier ses taux de commission et ses frais ; elle en informe l'Ingénieur dans un délai raisonnable avant leur entrée en vigueur.",
    "**6.4 Frais administratifs et achats de matériel.** Les frais administratifs officiels liés au projet et les fonds destinés à l'achat de matériel transitent par la Plateforme, sans commission : seuls les frais de transaction du prestataire de paiement s'appliquent.",
    "**6.5 Obligations fiscales et sociales.** L'Ingénieur est seul responsable de ses impôts, taxes et cotisations ; la Plateforme n'assume aucune obligation fiscale ou sociale pour son compte. Si une retenue à la source est légalement exigible, la Plateforme la prélève sur la somme due à l'Ingénieur et la reverse à l'administration. L'Ingénieur garantit la Plateforme et la rembourse intégralement de toute réclamation, redressement, pénalité ou intérêt de retard lié à sa situation fiscale ou sociale.",
    "**6.6 Échanges préalables avec le client.** L'Ingénieur peut fixer librement un prix pour un échange préalable avec un client (appel audio ou vidéo), notamment pour un renseignement ou un devis, ou le proposer gratuitement. La Plateforme prélève alors un pour cent (1 %) de ce prix, en plus des frais de transaction du prestataire de paiement.",
    "**Article 7 — Assurances et responsabilités**",
    "L'Ingénieur justifie, avant le démarrage de chaque mission et pendant toute sa durée, d'une assurance responsabilité civile professionnelle couvrant ses missions d'études. Pour ces missions, sa responsabilité est limitée aux études, notes de calcul et plans qu'il signe : elle ne s'étend pas à l'exécution des travaux, ni à une mauvaise lecture de ses documents par les intervenants du chantier, ni aux données fournies par des tiers qu'il n'a pas lui-même produites.",
    "En cas de suivi de chantier (article 4.2), il justifie en outre de l'assurance tous risques chantier ; sa responsabilité s'étend alors au suivi, dans les limites du contrat tripartite. La Plateforme ne répond ni de la qualité des études, ni de l'exécution des travaux, ni des litiges d'ordre technique entre le client et l'Ingénieur. Elle peut proposer une médiation amiable.",
    "**Article 8 — Obligations des Parties**",
    "L'Ingénieur s'engage à respecter les règles de l'art, les normes en vigueur et la déontologie de sa profession ; signer lui-même ses notes de calcul et ses plans (il répond seul de tout usage de sa signature par un tiers) ; respecter les délais et échéances enregistrés sur la Plateforme et informer le client de tout retard ; répondre à toute demande ou message d'un client dans un délai de quarante-huit (48) heures ; centraliser sur la Plateforme ses échanges, devis, livrables et paiements avec les clients qui en sont issus, y compris pour le chantier, sous réserve des rencontres déclarées (article 4.2) ; maintenir à jour son assurance.",
    "La Plateforme s'engage à rendre visible le profil de l'Ingénieur, à fournir les outils nécessaires à la réalisation des missions, à gérer le paiement des livrables selon les modalités de l'article 6.1, et à notifier toute modification des présentes conditions dans un délai raisonnable.",
    "**Article 9 — Non-contournement**",
    "Pendant la durée du contrat et deux (2) ans après le dernier échange avec un client rencontré via la Plateforme, l'Ingénieur et les professionnels qu'il inscrit s'interdisent d'échanger avec ce client hors Plateforme, sous réserve des rencontres déclarées (article 4.2), et de conclure directement avec lui toute mission. Toute violation entraîne la suspension du compte et le paiement d'une indemnité forfaitaire de vingt pour cent (20 %) du montant de la mission concernée, sans préjudice de tout autre recours.",
    "**Article 10 — Propriété intellectuelle**",
    "L'Ingénieur reste auteur de ses études, notes de calcul et plans. Le client peut les utiliser pour son seul projet, une fois la mission payée et validée. L'Ingénieur autorise la Plateforme à afficher son nom, sa photo et des visuels de son portfolio à des fins de promotion ; il peut retirer cette autorisation à tout moment.",
    "**Article 11 — Confidentialité et transcription des échanges**",
    "Le présent contrat est confidentiel. L'Ingénieur s'interdit de le communiquer, en tout ou partie, aux clients ou à tout tiers, sauf obligation légale ou à ses propres conseils tenus au secret professionnel. L'Ingénieur garde confidentielles les informations des clients (identité, terrain, budget, documents fonciers) et ne les utilise que pour la mission. Les Parties respectent la réglementation ivoirienne sur les données personnelles.",
    "Les visioconférences sont transcrites automatiquement par une intelligence artificielle, ce dont les participants sont informés à chaque séance. Cette transcription est une condition d'accès aux services, à laquelle l'Ingénieur consent en signant le présent contrat. Elle sert de trace écrite, de preuve en cas de litige et de contrôle du respect des règles de la Plateforme. Conservée pendant toute la collaboration, elle est remise en copie à chaque intervenant à son terme ; la Plateforme en garde une archive deux (2) ans, puis la supprime. L'Ingénieur dispose des droits d'accès, de rectification et d'opposition prévus par la loi n° 2013-450 du 19 juin 2013.",
    "**Article 12 — Évaluation**",
    "Après chaque mission, le client peut évaluer l'Ingénieur (délais, qualité, communication). Les évaluations sont visibles sur son profil.",
    "**Article 13 — Suspension et résiliation**",
    "Après un avertissement écrit resté sans effet, la Plateforme peut suspendre le compte en cas de manquement de l'Ingénieur à ses obligations, notamment en cas d'évaluations répétées insuffisantes, de retards répétés, ou d'assurance expirée. La suspension est immédiate en cas de fraude, de faux document ou de manquement à l'article 9. Chaque Partie peut résilier le contrat par écrit avec un préavis de trente (30) jours. Les missions en cours sont menées à terme et réglées selon l'article 6.",
    "**Article 14 — Prise d'effet et durée**",
    "Le contrat prend effet à l'immatriculation de TCHolding-Immo au RCCM, notifiée par écrit à l'Ingénieur ; la société reprendra alors les présents engagements, conformément au droit OHADA des sociétés commerciales. Il est conclu pour un (1) an, renouvelable par tacite reconduction, sauf résiliation.",
    "**Article 15 — Droit applicable et litiges**",
    "Le contrat est soumis au droit ivoirien et aux Actes uniformes OHADA. Tout litige fait d'abord l'objet d'une recherche de solution amiable pendant trente (30) jours ; à défaut, le Tribunal de commerce d'Abidjan est seul compétent.",
    `Signé électroniquement sur la Plateforme. Une copie signée au format PDF est adressée par courriel à contact@tcholding-immo.com et une autre à l'Ingénieur. Pour TCHolding-Immo : Mokou Joelle, Gérante. Pour l'Ingénieur : **${fullName}**, signature précédée de la mention « Lu et approuvé ».`,
  ];
}

function chefDeChantierParagraphs(fullName) {
  return [
    "**CONTRAT DE PARTENARIAT**",
    "**Chef de chantier — Plateforme TCHolding-Immo**",
    "**DOCUMENT CONFIDENTIEL**",
    `Entre les soussignés TCHolding-Immo, SARL unipersonnelle (SARLU) en cours de constitution, dont le siège sera situé à Abidjan, représentée par Mokou Joelle, en qualité de Gérante (« la Plateforme »), et **${fullName}**, exerçant à titre indépendant ou pour le compte d'une entreprise, ci-après « le Chef de chantier ». Ensemble « les Parties ». Il a été convenu ce qui suit :`,
    "**Article 1 — Objet**",
    `${COMMON_INTRO()} Le présent contrat fixe les conditions de référencement, d'exercice et de rémunération du Chef de chantier sur la Plateforme, qui agit comme intermédiaire technique, et non comme maître d'ouvrage, maître d'œuvre ou coordinatrice de chantier. Les CGU de la Plateforme s'appliquent en complément ; le présent contrat prévaut en cas de contradiction.`,
    "**Article 2 — Statut d'indépendant**",
    "Le Chef de chantier exerce en professionnel indépendant, sans lien de subordination avec la Plateforme. Il fixe librement ses prix, négocie librement ses missions avec le client et peut refuser toute demande. Il est seul responsable de ses obligations fiscales et sociales (article 6.5).",
    "**Article 3 — Conditions d'accès**",
    "Le compte du Chef de chantier est activé après vérification des pièces obligatoires suivantes :\n- une **pièce d'identité** en cours de validité\n- la copie d'un **diplôme ou d'une attestation professionnelle** dans le bâtiment\n- un **extrait de casier judiciaire**\n- un **numéro Mobile Money** (Wave, MTN ou Orange) ou un compte bancaire à son nom\n- les **références d'au moins trois (3) chantiers** réalisés (photos, attestations)",
    "Le Chef de chantier peut signer le présent contrat avant de transmettre ces pièces. En le signant, il s'engage à fournir, dès l'ouverture de son compte sur la Plateforme, l'ensemble des pièces et documents qui lui seront demandés. Le présent contrat s'applique alors à son compte, sans nouvelle signature. Le Chef de chantier communique son numéro de compte contribuable (NCC) s'il en dispose et, s'il exerce en société, le numéro RCCM de celle-ci.",
    "Le Chef de chantier signale tout changement ; toute pièce fausse ou périmée entraîne la suspension immédiate du compte. L'inscription est gratuite (article 6.3).",
    "**Article 4 — Missions**",
    "**4.1 Étendue des missions.** Le Chef de chantier réalise via la Plateforme les travaux de construction convenus avec le client et en dirige l'exécution sur le terrain. Le contenu de chaque mission est librement convenu avec le client et précisé dans le contrat tripartite (article 5).",
    "**4.2 Limites d'intervention.** Le Chef de chantier intervient dans les limites de ses compétences de technicien de chantier. Il n'établit pas les plans et respecte les plans et études établis par les autres professionnels du projet. Toute modification importante de ces plans ou études est signalée au client sur la Plateforme. Le Chef de chantier ne la réalise qu'après validation du client ; à défaut, il en porte seul la responsabilité.",
    "**4.3 Équipe et intervenants.** Le Chef de chantier choisit et coordonne les professionnels qui interviennent sur le chantier et les inscrit sur la Plateforme. Il répond d'eux, notamment de la qualité de leur travail et du respect de l'article 9.",
    "**4.4 Paiements et rencontres.** Tous les paiements du client liés au chantier transitent par la Plateforme. Tout paiement ou arrangement financier avec le client hors Plateforme constitue une violation de l'article 9. Les rencontres en personne avec le client ou son représentant sont déclarées sur la Plateforme.",
    "**Article 5 — Contrat tripartite**",
    "Chaque mission fait l'objet, avant son démarrage, d'un contrat tripartite entre le client, le Chef de chantier et la Plateforme. Son contenu varie selon les travaux : il précise les prestations convenues et les responsabilités de chacun. Pour la mission qu'il régit, il prévaut sur le présent contrat.",
    "**Article 6 — Paiement et commission**",
    "**6.1 Échéancier.** L'échéancier des paiements est librement convenu entre le client et le Chef de chantier et enregistré sur la Plateforme, où il fait foi.",
    "**6.2 Modalités de paiement.** Les modalités de paiement, y compris les justificatifs demandés, sont définies par la Plateforme et peuvent évoluer ; toute modification est notifiée au préalable aux clients et aux professionnels.",
    "**6.3 Commission.** La Plateforme prélève sur les sommes versées au Chef de chantier une commission de six pour cent (6 %), portée à sept pour cent (7 %) sur le premier contrat, dont un pour cent (1 %) au titre des frais d'inscription. Cette commission inclut les frais de transaction du prestataire de paiement : aucun autre frais n'est prélevé sur la rémunération du Chef de chantier, sous réserve des retenues légales prévues à l'article 6.5 et de la prime d'assurance prévue à l'article 7. La commission due par le client relève de conditions séparées. La Plateforme se réserve le droit de modifier ses tarifs, dont le taux de commission. Toute modification est notifiée au Chef de chantier au moins sept (7) jours à l'avance et ne s'applique pas aux contrats en cours avec les clients.",
    "**6.4 Achats de matériel.** Les fonds destinés à l'achat de matériel transitent par la Plateforme. Ils sont exonérés de commission, supportent uniquement les frais de transaction et restent distincts de la rémunération du Chef de chantier.",
    "**6.5 Obligations fiscales et sociales.** Le Chef de chantier est seul responsable de ses impôts, taxes et cotisations ; la Plateforme n'assume aucune obligation fiscale ou sociale pour son compte. Si une retenue à la source est légalement exigible, la Plateforme la prélève sur la somme due au Chef de chantier et la reverse à l'administration. Le Chef de chantier rembourse la Plateforme de toute somme réclamée au titre de sa situation fiscale ou sociale.",
    "**Article 7 — Assurances et responsabilités**",
    "Le Chef de chantier ne peut démarrer un chantier sans justifier d'une assurance responsabilité civile professionnelle en cours de validité couvrant ses missions, renouvelée chaque année. S'il n'en dispose pas, il peut y accéder par l'intermédiaire de la Plateforme. Il autorise alors la Plateforme à prélever la prime sur les paiements de ses chantiers, selon les modalités convenues avec lui, et à la reverser à l'assureur.",
    "Il répond de l'exécution des travaux qui lui sont confiés, y compris ceux réalisés par les professionnels qu'il fait intervenir, dans les limites du contrat tripartite. Sa responsabilité ne s'étend pas aux plans et études établis par d'autres professionnels, sauf s'il s'en écarte en violation de l'article 4.2. La Plateforme ne répond ni de la qualité ni de l'exécution des travaux, ni des litiges d'ordre technique entre le client et le Chef de chantier. Elle peut proposer une médiation amiable.",
    "**Article 8 — Obligations des Parties**",
    "Le Chef de chantier organise et négocie librement ses échanges avec le client. Il s'engage à respecter les règles de l'art, les normes en vigueur et les règles de sécurité sur le chantier ; respecter les délais convenus avec le client et l'informer de tout retard ; répondre à toute demande ou message d'un client dans un délai de quarante-huit (48) heures ; centraliser sur la Plateforme ses échanges, devis et paiements avec les clients qui en sont issus, sous réserve des rencontres déclarées (article 4.4) ; maintenir à jour son assurance.",
    "La Plateforme s'engage à rendre visible le profil du Chef de chantier, à fournir les outils nécessaires à la réalisation des missions, à verser les paiements selon les modalités prévues à l'article 6, et à notifier toute modification des présentes conditions dans un délai raisonnable.",
    "**Article 9 — Non-contournement**",
    "Pendant la durée du contrat et deux (2) ans après le dernier échange avec un client rencontré via la Plateforme, le Chef de chantier s'interdit, pour lui-même et pour les intervenants qu'il inscrit, d'échanger avec ce client hors Plateforme, sous réserve des rencontres déclarées (article 4.4), et de conclure directement avec lui toute mission. Toute violation entraîne la suspension du compte et le paiement d'une indemnité forfaitaire de vingt pour cent (20 %) du montant de la mission concernée, sans préjudice de tout autre recours.",
    "**Article 10 — Image et références**",
    "Le Chef de chantier autorise la Plateforme à afficher son nom, sa photo et des photos de ses chantiers à des fins de promotion ; il peut retirer cette autorisation à tout moment.",
    "**Article 11 — Confidentialité et transcription des échanges**",
    "Le présent contrat est confidentiel. Le Chef de chantier s'interdit de le communiquer, en tout ou partie, aux clients ou à tout tiers, sauf obligation légale. Le Chef de chantier garde confidentielles les informations des clients (identité, terrain, budget, documents fonciers) et ne les utilise que pour la mission.",
    "Les visioconférences sont transcrites automatiquement par une intelligence artificielle, ce dont les participants sont informés à chaque séance. Cette transcription est une condition d'accès aux services : le Chef de chantier y consent expressément en signant le présent contrat. Elles servent de trace écrite, de preuve en cas de litige et de contrôle du respect des règles de la Plateforme. À la fin de la collaboration, chaque intervenant reçoit la copie des échanges auxquels il a participé ; la Plateforme en garde une archive deux (2) ans à des fins de preuve, puis la supprime. Le Chef de chantier dispose des droits d'accès, de rectification et d'opposition prévus par la loi n° 2013-450 du 19 juin 2013.",
    "**Article 12 — Évaluation**",
    "Après chaque mission, le client peut évaluer le Chef de chantier. Les évaluations sont visibles sur son profil.",
    "**Article 13 — Suspension et résiliation**",
    "Après un avertissement écrit resté sans effet, la Plateforme peut suspendre le compte en cas de manquement du Chef de chantier à ses obligations, notamment en cas d'évaluations répétées insuffisantes, de retards répétés, de modification réalisée sans la validation prévue à l'article 4.2, ou d'assurance expirée. La suspension est immédiate en cas de fraude, de faux document ou de manquement à l'article 9. Chaque Partie peut résilier le contrat par écrit avec un préavis de trente (30) jours. Les missions en cours sont menées à terme.",
    "**Article 14 — Prise d'effet et durée**",
    "Le contrat prend effet à l'immatriculation de TCHolding-Immo au RCCM, notifiée par écrit au Chef de chantier ; la société reprendra alors les présents engagements, conformément à l'Acte uniforme OHADA relatif au droit des sociétés commerciales et du GIE. Il est conclu pour un (1) an, renouvelable par tacite reconduction, sauf résiliation.",
    "**Article 15 — Droit applicable et litiges**",
    "Le contrat est soumis au droit ivoirien et aux Actes uniformes OHADA. Tout litige fait d'abord l'objet d'une recherche de solution amiable pendant trente (30) jours ; à défaut, le Tribunal de commerce d'Abidjan est seul compétent.",
    `Le présent contrat est signé électroniquement. Un exemplaire au format PDF est adressé par courriel à contact@tcholding-immo.com et un autre au Chef de chantier. Pour TCHolding-Immo : Mokou Joelle, Gérante. Pour le Chef de chantier : **${fullName}**, signature précédée de la mention « Lu et approuvé ».`,
  ];
}

// Un seul point d'entrée par métier, calé sur SENIOR_TRADES (lib/constants.js).
export const PROVIDER_CONTRACTS = {
  Architecture: { label: "l'Architecte", buildParagraphs: architectureParagraphs },
  "Ingénieur génie civil": { label: "l'Ingénieur", buildParagraphs: ingenieurParagraphs },
  "Chef de chantier": { label: "le Chef de chantier", buildParagraphs: chefDeChantierParagraphs },
};

export function providerContractParagraphs(trade, fullName) {
  const entry = PROVIDER_CONTRACTS[trade];
  if (!entry) return null;
  return entry.buildParagraphs(fullName || "…………………………………");
}

export function providerContractPlainText(trade, fullName, signedAt) {
  const paragraphs = providerContractParagraphs(trade, fullName);
  if (!paragraphs) return null;
  const plain = paragraphs.map((p) => p.replace(/\*\*/g, ""));
  const signatureLine = signedAt
    ? `\nSigné par ${fullName} le ${new Date(signedAt).toLocaleString("fr-FR")}.`
    : "";
  return plain.join("\n\n") + signatureLine;
}
