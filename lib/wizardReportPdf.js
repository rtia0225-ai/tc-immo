import PDFDocument, { registerStdFonts } from "pdfkit";
import Helvetica from "pdfkit/standard-fonts/Helvetica";
import HelveticaBold from "pdfkit/standard-fonts/HelveticaBold";
import { buildRoadmap } from "@/lib/constructionRoadmap";

// Voir lib/providerContractPdf.js : une fois packagé par webpack, pdfkit
// ne peut plus charger ses polices standard depuis son propre dossier
// (confirmé en production le 10/12/2026 sur l'autre générateur de PDF qui
// partage ce code) ; on les enregistre donc explicitement (export nommé,
// pas une méthode statique de la classe par défaut).
registerStdFonts(Helvetica, HelveticaBold);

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
    letter: "G",
    title: "Le géomètre-topographe",
    subtitle: "Sécuriser le terrain",
    bullets: [
      [
        { text: "Titre provisoire transformé en titre permanent (ACD). ", bold: true },
        { text: "Seul un titre permanent protège durablement la propriété (loi n°2020-624 du 14 août 2020)." },
      ],
      [
        { text: "Certificat d'Urbanisme (CU). ", bold: true },
        { text: "Fixe ce que la parcelle autorise à construire ; indispensable pour déposer le Permis de Construire." },
      ],
    ],
  },
  {
    letter: "A",
    title: "L'architecte",
    subtitle: "Donner une forme légale au projet",
    bullets: [
      [
        { text: "Recours obligatoire ", bold: true },
        { text: "pour la plupart des projets (loi n°2019-576 du 26 juin 2019), sauf très petites constructions." },
      ],
      [
        { text: "Dessine les plans, dépose le Permis de Construire en votre nom et vous le remet une fois obtenu. ", bold: false },
        { text: "Le terrain et le permis restent les vôtres." },
      ],
    ],
  },
  {
    letter: "I",
    title: "L'ingénieur génie civil",
    subtitle: "Garantir la solidité, pour les bâtiments plus importants",
    bullets: [
      [
        { text: "Obligatoire ", bold: true },
        { text: "pour un immeuble à étages, un sous-sol ou un local commercial : calcule la résistance du sol et de la structure." },
      ],
      [
        { text: "Non requis ", bold: true },
        { text: "pour une maison simple (villa, duplex R+1) : l'architecte porte seul le dossier." },
      ],
    ],
  },
  {
    letter: "C",
    title: "Le chef de chantier",
    subtitle: "Exécuter, dans le respect du permis obtenu",
    bullets: [
      [
        { text: "Recrute et coordonne ", bold: true },
        { text: "les corps de métier (maçons, électriciens, plombiers...) et supervise le chantier jusqu'à la livraison." },
      ],
      [
        { text: "Toute modification du projet ", bold: true },
        { text: "(hauteur, emprise) expose à des sanctions : la construction doit rester fidèle au permis." },
      ],
    ],
  },
];

function writeBullet(doc, segments, { x, width, markerColor }) {
  const bulletX = x;
  const textX = x + 14;
  doc.circle(bulletX + 3, doc.y + 6, 3).fill(markerColor);
  segments.forEach((seg, i) => {
    doc.font(seg.bold ? "Helvetica-Bold" : "Helvetica").fontSize(10).fillColor(INK);
    const isLast = i === segments.length - 1;
    doc.text(seg.text, textX, doc.y, {
      continued: !isLast,
      width: width - 14,
      lineGap: 2,
    });
  });
  doc.moveDown(0.35);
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

    doc
      .fillColor(GRAY)
      .font("Helvetica")
      .fontSize(10.5)
      .text(
        "Qui intervient à chaque étape, et pourquoi — en bref.",
        marginX,
        doc.y,
        { width: contentWidth, lineGap: 2 }
      );
    doc.moveDown(0.5);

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

    // Sections détaillées, acteur par acteur — visuelles et courtes :
    // pastille-icône + titre + 2 puces, pas des paragraphes.
    SECTIONS.forEach((section) => {
      ensureSpace(doc, 110, marginX);
      doc.moveDown(0.3);

      const iconY = doc.y;
      doc.circle(marginX + 12, iconY + 12, 12).fill(BRAND);
      doc
        .fillColor("#ffffff")
        .font("Helvetica-Bold")
        .fontSize(12)
        .text(section.letter, marginX, iconY + 6, { width: 24, align: "center" });

      doc
        .fillColor(INK)
        .font("Helvetica-Bold")
        .fontSize(13)
        .text(section.title, marginX + 32, iconY, { width: contentWidth - 32 });
      doc
        .fillColor(MUTED)
        .font("Helvetica")
        .fontSize(9.5)
        .text(section.subtitle, marginX + 32, doc.y, { width: contentWidth - 32 });

      doc.y = Math.max(doc.y, iconY + 25) + 3;

      section.bullets.forEach((segments) => {
        ensureSpace(doc, 50, marginX);
        writeBullet(doc, segments, { x: marginX + 32, width: contentWidth - 32, markerColor: BRAND });
      });
    });

    // Bandeau de clôture
    ensureSpace(doc, 150, marginX);
    doc.moveDown(0.4);
    const closingY = doc.y;
    const closingHeight = 100;
    doc.roundedRect(marginX, closingY, contentWidth, closingHeight, 8).fill("#F3F7F1");
    doc
      .fillColor(INK)
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("Pourquoi avancer étape par étape", marginX + 16, closingY + 14, {
        width: contentWidth - 32,
      });
    doc
      .font("Helvetica")
      .fontSize(9.5)
      .text(
        "Chaque étape correspond à une vérification imposée par l'État ivoirien : sauter une étape expose à un arrêt de chantier, une amende, voire une démolition. Sur TCHolding-Immo, chaque professionnel est vérifié et chaque paiement correspond à une étape réellement validée.",
        marginX + 16,
        doc.y + 2,
        { width: contentWidth - 32, lineGap: 2 }
      );
    doc
      .font("Helvetica-Bold")
      .fillColor(BRAND_DARK)
      .fontSize(9.5)
      .text("Profils vérifiés : tcholding-immo.com/artisans", marginX + 16, doc.y + 6);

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
