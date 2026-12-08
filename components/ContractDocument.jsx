// Rendu du contrat professionnel au visuel d'un document Word/PDF (A4,
// Arial, texte justifié, titres d'article en bleu foncé, mention
// confidentielle en rouge) plutôt qu'une simple page web — demande de
// Rose du 08/12/2026 : "je veux que le client ait l'impression d'être
// dans un fichier PDF", le même format que le document qu'elle fournit.
// Reprend les règles de mise en forme du skill contrat-pro-tcholding-immo.
// Propre aux contrats professionnels (architecte/ingénieur/chef de
// chantier) : le NDA et le contrat tripartite restent sur NdaDocument.
function ContractParagraph({ text }) {
  const trimmed = text.trim();
  const fullMatch = trimmed.match(/^\*\*(.+)\*\*$/);
  const fullBold = fullMatch ? fullMatch[1] : null;

  if (fullBold === "CONTRAT DE PARTENARIAT") {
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
    </div>
  );
}
