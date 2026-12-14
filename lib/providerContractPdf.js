import PDFDocument, { registerStdFonts } from "pdfkit";
import Helvetica from "pdfkit/standard-fonts/Helvetica";
import HelveticaBold from "pdfkit/standard-fonts/HelveticaBold";
import fs from "fs";
import path from "path";
import { providerContractParagraphs } from "@/lib/providerContracts";

// Signature de Mokou Joelle (Gérante), présente sur les contrats PDF
// fournis par Rose — oubliée lors de la reproduction du contenu le
// 14/12/2026, ajoutée ici côté « Pour TCHolding-Immo ».
const GERANTE_SIGNATURE_PATH = path.join(process.cwd(), "public", "signatures", "mokou-joelle-signature.png");

// Une fois packagé par webpack (route serverless Vercel), pdfkit ne peut
// plus lire ses polices standard depuis son propre dossier au chargement
// (ERR_PACKAGE_PATH_NOT_EXPORTED / "Cannot find module"), même avec
// serverComponentsExternalPackages — en pratique ça ne tenait pas pour
// cette Server Action (constaté en production le 10/12/2026). On
// enregistre donc les polices explicitement, via des imports normaux que
// webpack sait inclure (registerStdFonts est un export nommé, pas une
// méthode statique de la classe par défaut).
registerStdFonts(Helvetica, HelveticaBold);

// Génère la copie PDF du contrat professionnel signé, envoyée par e-mail
// au professionnel et à l'administratrice après la signature en ligne
// (app/invite/[token]/contract/actions.js). Avant le 10/12/2026, seul le
// texte brut du contrat était envoyé dans le corps de l'e-mail — Rose a
// demandé une véritable pièce jointe PDF, à la même mise en forme que le
// contrat affiché sur le site (components/ContractDocument.jsx), qui
// reprend elle-même les règles du skill contrat-pro-tcholding-immo.
// Rester synchronisé avec ContractDocument.jsx : même contenu
// (providerContractParagraphs), même logique de détection des titres,
// sous-titres, mention confidentielle et listes à tirets.

const BRAND_RED = "#A10D2C";
const ARTICLE_BLUE = "#1F3A5F";
const INK = "#161a1e";
const MUTED = "#6b7280";

// align reste en "left" par défaut : pdfkit répartit mal l'espace de
// justification entre des segments "continued" de styles différents
// (gras/normal) sur une même ligne — un seul gros espace apparaît avant
// le dernier segment plutôt qu'une répartition régulière. Même choix que
// writeBullet() dans lib/wizardReportPdf.js pour cette raison.
function renderInlineBold(doc, text, { size = 10, color = INK, align = "left" } = {}) {
  // Le flag "bold" de chaque segment est calculé sur l'index AVANT filtrage
  // des segments vides (sinon un "**gras**" en tout début de texte décale
  // la parité et inverse gras/normal pour tout le reste du paragraphe).
  const raw = text.split(/\*\*(.+?)\*\*/g).map((part, i) => ({ text: part, bold: i % 2 === 1 }));
  // pdfkit avale l'espace de tête d'un run "continued" quand le style
  // change (gras -> normal) : "missions.** Le Chef" devenait
  // "missions.Le Chef". On déplace cet espace à la fin du segment
  // précédent, où il est conservé.
  for (let i = 1; i < raw.length; i += 1) {
    const match = raw[i].text.match(/^\s+/);
    if (match) {
      raw[i - 1].text += match[0];
      raw[i].text = raw[i].text.slice(match[0].length);
    }
  }
  const segments = raw.filter((seg) => seg.text !== "");
  if (segments.length === 0) return;
  segments.forEach((seg, i) => {
    const isLast = i === segments.length - 1;
    doc.font(seg.bold ? "Helvetica-Bold" : "Helvetica").fontSize(size).fillColor(color);
    doc.text(seg.text, { continued: !isLast, align, lineGap: 2 });
  });
}

function renderParagraph(doc, raw) {
  const trimmed = raw.trim();
  const fullMatch = trimmed.match(/^\*\*(.+)\*\*$/);
  const fullBold = fullMatch ? fullMatch[1] : null;

  if (fullBold === "CONTRAT DE PARTENARIAT") {
    doc.font("Helvetica-Bold").fontSize(16).fillColor(INK).text(fullBold, { align: "center", characterSpacing: 0.5 });
    doc.moveDown(0.3);
    return;
  }

  if (fullBold === "DOCUMENT CONFIDENTIEL") {
    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor(BRAND_RED)
      .text(fullBold, { align: "center", characterSpacing: 1.5 });
    doc.moveDown(1);
    return;
  }

  if (fullBold && /^Article\s+\d+/.test(fullBold)) {
    doc.moveDown(0.9);
    doc.font("Helvetica-Bold").fontSize(11.5).fillColor(ARTICLE_BLUE).text(fullBold, { align: "left" });
    doc.moveDown(0.35);
    return;
  }

  if (fullBold) {
    // Sous-titre métier (ex. "Architecte — Plateforme TCHolding-Immo").
    doc.font("Helvetica").fontSize(10).fillColor(MUTED).text(fullBold, { align: "center" });
    doc.moveDown(0.6);
    return;
  }

  // Liste à tirets (ex. pièces exigées à l'article 3) : lignes "- élément"
  // à l'intérieur du paragraphe.
  const lines = raw.split("\n");
  const hasList = lines.some((l) => l.trim().startsWith("- "));
  if (hasList) {
    const introLines = lines.filter((l) => l.trim() && !l.trim().startsWith("- "));
    const items = lines.filter((l) => l.trim().startsWith("- "));
    introLines.forEach((l) => {
      renderInlineBold(doc, l.trim());
      doc.moveDown(0.3);
    });
    items.forEach((l) => {
      const itemText = l.trim().replace(/^- /, "");
      renderInlineBold(doc, `•  ${itemText}`, { align: "left" });
      doc.moveDown(0.22);
    });
    doc.moveDown(0.4);
    return;
  }

  renderInlineBold(doc, trimmed);
  doc.moveDown(0.5);
}

export function buildProviderContractPdfBuffer({ trade, fullName, signedAt, signatureImageBuffer }) {
  return new Promise((resolve, reject) => {
    const paragraphs = providerContractParagraphs(trade, fullName);
    if (!paragraphs) {
      reject(new Error(`Métier inconnu pour le contrat PDF : ${trade}`));
      return;
    }

    const doc = new PDFDocument({ size: "A4", margin: 56, bufferPages: true });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    paragraphs.forEach((p) => renderParagraph(doc, p));

    try {
      doc.image(GERANTE_SIGNATURE_PATH, { fit: [150, 55] });
      doc.moveDown(0.3);
    } catch {
      // Image de signature illisible : on poursuit sans bloquer l'envoi du PDF.
    }

    if (signedAt) {
      doc.moveDown(1);
      doc
        .strokeColor("#dddddd")
        .moveTo(doc.x, doc.y)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y)
        .stroke();
      doc.moveDown(0.6);
      doc
        .font("Helvetica-Bold")
        .fontSize(8.5)
        .fillColor(MUTED)
        .text("SIGNATURE ÉLECTRONIQUE", { characterSpacing: 1 });
      doc.moveDown(0.4);

      if (signatureImageBuffer) {
        try {
          doc.image(signatureImageBuffer, { fit: [160, 70] });
          doc.moveDown(0.3);
        } catch {
          // Image de signature illisible : on poursuit sans bloquer l'envoi du PDF.
        }
      }

      doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(fullName);
      const formatted = new Date(signedAt).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });
      doc.font("Helvetica").fontSize(9).fillColor(MUTED).text(`Signé électroniquement le ${formatted} via tcholding-immo.com`);
    }

    doc.end();
  });
}
