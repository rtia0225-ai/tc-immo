// Affiche un paragraphe pouvant contenir du gras au format **texte**,
// sans dangerouslySetInnerHTML.
function Paragraph({ text }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <p className="mt-3 text-sm leading-relaxed text-ink text-justify first:mt-0">
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>))}
    </p>
  );
}

export default function NdaDocument({ paragraphs }) {
  return (
    <div className="rounded-lg bg-white shadow-card p-5">
      {paragraphs.map((p, i) => (
        <Paragraph key={i} text={p} />
      ))}
    </div>
  );
}
