// Rendu du contrat professionnel au visuel d'un document Word/PDF (A4,
// Arial, texte justifié, titres d'article en bleu foncé, mention
// confidentielle en rouge) plutôt qu'une simple page web — demande de
// Rose du 08/12/2026 : "je veux que le client ait l'impression d'être
// dans un fichier PDF", le même format que le document qu'elle fournit.
// Reprend les règles de mise en forme du skill contrat-pro-tcholding-immo.
// Utilisé pour les contrats de partenariat professionnel (architecte/
// ingénieur/chef de chantier) et, depuis le 16/12/2026, pour le contrat
// tripartite de chaque projet (lib/projectContract.js) — le NDA reste sur
// NdaDocument.
function renderInlineBold(line, keyPrefix) {
  const parts = line.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={`${keyPrefix}-${i}`}>{part}</strong> : <span key={`${keyPrefix}-${i}`}>{part}</span>
  );
}

function ContractParagraph({ text }) {
  const trimmed = text.trim();
  const fullMatch = trimmed.match(/^\*\*(.+)\*\*$/);
  const fullBold = fullMatch ? fullMatch[1] : null;

  if (fullBold === "CONTRAT DE PARTENARIAT" || fullBold === "CONTRAT DE COLLABORATION TRIPARTITE") {
    return (
      <h1 className="text-center font-heading text-lg font-bold uppercase tracking-wide text-ink">{fullBold}</h1>
    );
  }

  if (fullBold === "DOCUMENT CONFIDENTIEL") {
    return (
      <p className="mt-2 text-center text-xs font-bold uppercase tracking-widest text-brand">{fullBold}</p>
    );
  }

  if (fullBold && /^Article\s+\d+/.test(fullBold)) {
    return <h2 className="mt-7 text-[13px] font-bold text-[#1F3A5F] first:mt-0">{fullBold}</h2>;
  }

  if (fullBold) {
    // Sous-titre métier, seule ligne en gras restante (ex: "Architecte —
    // Plateforme TCHolding-Immo").
    return <p className="text-center text-sm text-gray-500">{fullBold}</p>;
  }

  // Liste à tirets : lignes "- élément" à l'intérieur d'un même paragraphe
  // (ex. pièces exigées à l'inscription) — rendue en <ul>, pas en bloc dense.
  const lines = text.split("\n");
  const hasList = lines.some((l) => l.trim().startsWith("- "));
  if (hasList) {
    const introLines = lines.filter((l) => l.trim() && !l.trim().startsWith("- "));
    const items = lines.filter((l) => l.trim().startsWith("- "));
    return (
      <>
        {introLines.map((l, i) => (
          <p key={`intro-${i}`} className="mt-3 text-justify text-[13px] leading-[1.7] text-ink first:mt-0">
            {renderInlineBold(l.trim(), `intro-${i}`)}
          </p>
        ))}
        <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-[1.6] text-ink">
          {items.map((l, i) => (
            <li key={`item-${i}`}>{renderInlineBold(l.trim().replace(/^- /, ""), `item-${i}`)}</li>
          ))}
        </ul>
      </>
    );
  }

  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <p className="mt-3 text-justify text-[13px] leading-[1.7] text-ink first:mt-0">
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>))}
    </p>
  );
}

export default function ContractDocument({ paragraphs }) {
  return (
    <div
      className="mx-auto w-full max-w-[680px] rounded-sm bg-white p-6 shadow-card sm:p-12"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {paragraphs.map((p, i) => (
        <ContractParagraph key={i} text={p} />
      ))}
      {/* Signature de Mokou Joelle (Gérante), présente sur les contrats
          PDF fournis par Rose — oubliée lors de la reproduction du
          contenu le 14/12/2026, ajoutée ici côté « Pour TCHolding-Immo ». */}
      <img
        src="/signatures/mokou-joelle-signature.png"
        alt="Signature de Mokou Joelle, Gérante"
        className="mt-1 h-16 w-auto"
      />
    </div>
  );
}
