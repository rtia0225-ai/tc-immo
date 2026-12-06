import PDFDocument from "pdfkit";
import { buildRoadmap } from "@/lib/constructionRoadmap";

// Rapport PDF détaillé envoyé depuis le simulateur "Trouver ma démarche"
// (ConstructionWizard, page d'accueil). Contrairement à la feuille de
// route affichée dans le simulateur (volontairement courte et sans
// jargon), ce document explique en détail, acteur par acteur, pourquoi
// chaque étape existe, avec les textes de loi concernés et les termes
// techniques définis — c'est un document que la personne garde et
// consulte, pas un résumé d'écran.
//
// Bases légales citées (vérifiées, à ne pas modifier sans re-vérifier) :
// - Loi n°2020-624 du 14 août 2020 instituant le Code de l'Urbanisme et
//   du Domaine foncier urbain (lotissement, Certificat d'Urbanisme, ACD).
// - Loi n°2019-576 du 26 juin 2019 instituant le Code de la Construction
//   et de l'Habitat (permis de construire, rôle de l'architecte).

const BRAND = "#9F0F2E";
const BRAND_DARK = "#7A0B23";
const BRAND_LIGHT = "#F5DEE2";
const INK = "#161a1e";
const GRAY = "#555555";
const MUTED = "#8a8a8a";

const SECTIONS = [
  {
    title: "Le géomètre-topographe : sécuriser le terrain",
    paragraphs: [
      [
        { text: "Avant même de penser à construire, il faut que le terrain lui-même soit en règle. " },
        { text: "C'est le rôle du géomètre-topographe, et c'est la première raison pour laquelle on recommande de ne jamais sauter cette étape : un terrain mal sécurisé peut être contesté ou repris, même après des années de construction." },
      ],
      [
        { text: "Transformer un titre provisoire en titre permanent (ACD). ", bold: true },
        { text: "Une attestation villageoise ou une lettre d'attribution n'est qu'une étape intermédiaire. Le titre permanent — l'Arrêté de Concession Définitive (ACD), ou à défaut un Titre Foncier — est ce qui protège réellement la propriété sur la durée. La loi n°2020-624 du 14 août 2020 (Code de l'Urbanisme et du Domaine foncier urbain) encadre cette conversion : le géomètre borne le terrain, monte le dossier technique et le dépose auprès de l'État en votre nom." },
      ],
      [
        { text: "Obtenir le Certificat d'Urbanisme (CU). ", bold: true },
        { text: "Ce document officiel fixe les règles d'urbanisme qui s'appliquent précisément à votre parcelle : hauteur maximale autorisée, reculs à respecter, usage du sol. Sans lui, impossible de savoir avec certitude ce que le terrain permet réellement de construire. Le Permis de Construire ne peut pas être déposé sans cette référence." },
      ],
    ],
  },
  {
    title: "L'architecte : donner une forme légale au projet",
    paragraphs: [
      [
        { text: "En Côte d'Ivoire, le recours à un architecte agréé, inscrit à l'Ordre des Architectes de Côte d'Ivoire, est une obligation légale pour la plupart des projets (la loi n°2019-576 du 26 juin 2019, Code de la Construction et de l'Habitat, prévoit une dispense uniquement pour les constructions de très petite taille et de faible coût). Ce n'est pas une simple formalité : c'est l'architecte qui transforme votre projet en dossier conforme aux règles de construction, et qui le dépose en votre nom auprès des autorités." },
      ],
      [
        { text: "Concrètement, l'architecte s'appuie sur le Certificat d'Urbanisme obtenu précédemment, ainsi que sur les visas techniques des concessionnaires de réseaux (CIE pour l'électricité, SODECI pour l'eau, et la Direction de l'Assainissement et du Drainage), qui confirment que les raccordements nécessaires sont possibles. Il conçoit les plans, dépose le dossier de Permis de Construire, et vous le remet une fois obtenu. Le terrain et le permis restent intégralement les vôtres." },
      ],
    ],
  },
  {
    title: "L'ingénieur génie civil : garantir la solidité, pour les bâtiments plus importants",
    paragraphs: [
      [
        { text: "Pour un immeuble de plusieurs étages, un sous-sol ou un local commercial, les plans de l'architecte ne suffisent pas : il faut aussi la signature d'un ingénieur en génie civil, qui calcule la résistance du sol et la solidité de la structure (béton, ferraillage). Cette étude technique conditionne elle aussi l'acceptation du dossier par les autorités, car elle engage la sécurité des futurs occupants. C'est une responsabilité que la réglementation ne laisse pas à l'appréciation du maître d'ouvrage." },
      ],
      [
        { text: "Pour une maison d'habitation simple (villa basse ou duplex R+1), cette étude n'est généralement pas exigée, et l'architecte peut porter seul le dossier." },
      ],
    ],
  },
  {
    title: "Le technicien BTP : exécuter, dans le respect du permis obtenu",
    paragraphs: [
      [
        { text: "Une fois le Permis de Construire délivré, la construction elle-même doit rester conforme à ce qui a été autorisé. Toute modification substantielle (hauteur, emprise, destination du bâtiment) expose à des sanctions, y compris une démolition. Le technicien BTP recrute et coordonne les corps de métier nécessaires (maçons, électriciens, plombiers...) et supervise le chantier jusqu'à la livraison, en restant dans le cadre fixé par le permis." },
      ],
      [
        { text: "C'est aussi à cette étape que le suivi à distance devient précieux pour la diaspora : chaque avancée peut être vérifiée avant chaque paiement, plutôt que de devoir faire confiance à l'aveugle." },
      ],
    ],
  },
  {
    title: "Pourquoi on ne peut pas sauter d'étape",
    paragraphs: [
      [
        { text: "Chacune de ces étapes correspond à une vérification que l'État ivoirien impose avant de laisser construire : la légalité du terrain (Code de l'Urbanisme et du Domaine foncier urbain), puis la conformité et la sécurité du bâtiment (Code de la Construction et de l'Habitat). Construire sans ces autorisations expose à un risque réel : arrêt de chantier, amende, voire démolition de ce qui a déjà été construit. Une perte qui est presque toujours plus coûteuse que le temps pris pour sécuriser chaque étape en amont." },
      ],
      [
        { text: "C'est pour cette raison que TCHolding-Immo structure l'ensemble du parcours autour de professionnels vérifiés à chaque étape, et d'un paiement découpé en plusieurs échéances, liées chacune à une étape réellement validée." },
      ],
    ],
  },
];

function writeRichParagraph(doc, segments, { x, width }) {
  segments.forEach((seg, i) => {
    doc.font(seg.bold ? "Helvetica-Bold" : "Helvetica").fontSize(10.5).fillColor(INK);
    const isLast = i === segments.length - 1;
    doc.text(seg.text, x, undefined, {
      continued: !isLast,
      width,
      lineGap: 3,
    });
  });
  doc.moveDown(0.9);
}

function ensureSpace(doc, needed, marginX) {
  if (doc.y > doc.page.height - needed) {
    doc.addPage();
    doc.y = 50;
    doc.x = marginX;
  }
}

export function buildWizardReportPdfBuffer(answers) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 0, bufferPages: true });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width;
    const marginX = 50;
    const contentWidth = pageWidth - marginX * 2;

    // Bandeau d'en-tête
    doc.rect(0, 0, pageWidth, 118).fill(BRAND);
    doc
      .fillColor("#ffffff")
      .font("Helvetica-Bold")
      .fontSize(12)
      .text("TCHOLDING-IMMO", marginX, 32, { characterSpacing: 1.5 });
    doc
      .font("Helvetica-Bold")
      .fontSize(19)
      .text("Votre rapport détaillé : construire en Côte d'Ivoire, étape par étape", marginX, 52, {
        width: contentWidth,
      });

    doc.y = 140;
    doc.x = marginX;

    writeRichParagraph(
      doc,
      [
        {
          text: "Construire à distance, depuis l'étranger, suppose de comprendre précisément qui intervient à chaque étape et pourquoi la réglementation ivoirienne l'exige. Ce rapport reprend, acteur par acteur, l'ensemble du parcours, du terrain jusqu'à la livraison du chantier.",
        },
      ],
      { x: marginX, width: contentWidth }
    );

    // Encadré personnalisé : ce qui concerne directement la personne,
    // d'après ses réponses dans le simulateur (contenu identique à celui
    // affiché sur le site, pour ne jamais diverger).
    const roadmap = buildRoadmap(answers || {});
    if (roadmap.length) {
      const boxX = marginX;
      const boxWidth = contentWidth;
      const boxPadding = 16;
      let boxY = doc.y + 6;

      doc.font("Helvetica-Bold").fontSize(11);
      const introHeight = doc.heightOfString(
        "D'après vos réponses dans le simulateur, voici ce qui vous concerne directement :",
        { width: boxWidth - boxPadding * 2 }
      );

      doc.font("Helvetica").fontSize(10);
      let itemsHeight = 0;
      const itemHeights = roadmap.map((s) => {
        const h = doc.heightOfString(`${s.title} — ${s.text}`, {
          width: boxWidth - boxPadding * 2 - 14,
          lineGap: 2,
        });
        itemsHeight += h + 8;
        return h;
      });

      const boxHeight = boxPadding * 2 + introHeight + 8 + itemsHeight;
      ensureSpace(doc, boxHeight + 40, marginX);
      boxY = doc.y;

      doc.roundedRect(boxX, boxY, boxWidth, boxHeight, 8).fill(BRAND_LIGHT);
      doc
        .fillColor(BRAND_DARK)
        .font("Helvetica-Bold")
        .fontSize(11)
        .text(
          "D'après vos réponses dans le simulateur, voici ce qui vous concerne directement :",
          boxX + boxPadding,
          boxY + boxPadding,
          { width: boxWidth - boxPadding * 2 }
        );

      let itemY = doc.y + 8;
      roadmap.forEach((s, i) => {
        doc
          .fillColor(INK)
          .font("Helvetica-Bold")
          .fontSize(10)
          .text(`${s.title} — `, boxX + boxPadding + 14, itemY, {
            continued: true,
            width: boxWidth - boxPadding * 2 - 14,
            lineGap: 2,
          });
        doc.font("Helvetica").text(s.text);
        itemY = doc.y + 8;
      });

      doc.y = boxY + boxHeight + 24;
      doc.x = marginX;
    }

    // Sections détaillées, acteur par acteur
    SECTIONS.forEach((section) => {
      ensureSpace(doc, 160, marginX);
      doc.moveDown(0.3);
      doc
        .fillColor(BRAND)
        .font("Helvetica-Bold")
        .fontSize(14)
        .text(section.title, marginX, doc.y, { width: contentWidth });
      doc.moveDown(0.4);

      section.paragraphs.forEach((segments) => {
        ensureSpace(doc, 90, marginX);
        writeRichParagraph(doc, segments, { x: marginX, width: contentWidth });
      });
    });

    // Bandeau de clôture
    ensureSpace(doc, 140, marginX);
    doc.moveDown(0.4);
    const closingY = doc.y;
    const closingHeight = 92;
    doc.roundedRect(marginX, closingY, contentWidth, closingHeight, 8).fill("#F3F7F1");
    doc
      .fillColor(INK)
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("Avancer avec des professionnels déjà vérifiés", marginX + 16, closingY + 14, {
        width: contentWidth - 32,
      });
    doc
      .font("Helvetica")
      .fontSize(10)
      .text(
        "Sur TCHolding-Immo, chacun de ces professionnels (géomètre-topographe, architecte, ingénieur génie civil, technicien BTP) est vérifié avant d'apparaître sur la plateforme, et chaque paiement correspond à une étape réellement validée. Profils vérifiés : tcholding-immo.com/artisans",
        marginX + 16,
        doc.y + 2,
        { width: contentWidth - 32, lineGap: 2 }
      );

    doc.y = closingY + closingHeight + 20;
    doc
      .fillColor(MUTED)
      .font("Helvetica")
      .fontSize(8)
      .text(
        "Sources : Loi n°2020-624 du 14 août 2020 instituant le Code de l'Urbanisme et du Domaine foncier urbain ; Loi n°2019-576 du 26 juin 2019 instituant le Code de la Construction et de l'Habitat. Ce rapport est fourni à titre informatif et ne remplace pas l'avis d'un professionnel du droit ou de la construction sur votre situation précise.",
        marginX,
        doc.y,
        { width: contentWidth, lineGap: 2 }
      );

    doc.end();
  });
}
