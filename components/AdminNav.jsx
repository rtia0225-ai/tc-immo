import Link from "next/link";

// Espace admin réorganisé le 18/12/2026 (demande de Rose) : plus une liste
// à plat de pastilles, mais des sections ("Activité en direct",
// "Professionnels", "Clients", "Site") dans lesquelles on entre, chacune
// avec ses propres sous-rubriques.
const SECTIONS = [
  { key: "feed", label: "Activité en direct", href: "/admin/feed" },
  {
    key: "pros",
    label: "Professionnels",
    links: [
      { href: "/admin/artisans", label: "Liste" },
      { href: "/admin/pending", label: "En attente" },
      { href: "/admin/artisan-invites", label: "Inviter un professionnel" },
      { href: "/admin/testers", label: "Testeurs" },
      { href: "/admin/documents", label: "Documents à vérifier" },
      { href: "/admin/interview-availability", label: "Créneaux d'entretien" },
    ],
  },
  {
    key: "clients",
    label: "Clients",
    links: [
      { href: "/admin/clients", label: "Liste" },
      { href: "/admin/activity", label: "Parcours des clients" },
      { href: "/admin/wizard-leads", label: "Rapport simulateur" },
    ],
  },
  {
    key: "site",
    label: "Site",
    links: [
      { href: "/admin/content", label: "Contenu du site" },
      { href: "/admin/milestone-content", label: "Contenu pédagogique" },
      { href: "/admin/market-preview", label: "Aperçu CI / Diaspora" },
      { href: "/admin/analytics", label: "Fréquentation" },
    ],
  },
];

export default function AdminNav({ current }) {
  const activeSection = SECTIONS.find((s) => s.href === current || s.links?.some((l) => l.href === current));

  return (
    <div className="border-b border-gray-200 bg-gray-50">
      <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pt-3">
        {SECTIONS.map((s) => {
          const href = s.href || s.links[0].href;
          const isActive = activeSection?.key === s.key;
          return (
            <Link
              key={s.key}
              href={href}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-bold transition ${
                isActive ? "bg-ink text-white" : "bg-white text-gray-600 shadow-sm hover:bg-gray-100"
              }`}
            >
              {s.label}
            </Link>
          );
        })}
      </div>
      {activeSection?.links && (
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 py-2">
          {activeSection.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
                current === l.href ? "bg-brand text-white" : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
