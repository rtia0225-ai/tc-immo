import Link from "next/link";

const LINKS = [
  { href: "/admin/feed", label: "Activité en direct" },
  { href: "/admin/artisans", label: "Professionnels" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/artisan-invites", label: "Inviter un professionnel" },
  { href: "/admin/testers", label: "Liens testeurs" },
  { href: "/admin/pending", label: "En attente" },
  { href: "/admin/documents", label: "Documents à vérifier" },
  { href: "/admin/activity", label: "Parcours des clients" },
  { href: "/admin/analytics", label: "Fréquentation" },
  { href: "/admin/wizard-leads", label: "Rapport simulateur" },
  { href: "/admin/milestone-content", label: "Contenu pédagogique" },
  { href: "/admin/content", label: "Contenu du site" },
  { href: "/admin/market-preview", label: "Aperçu CI / Diaspora" },
  { href: "/admin/interview-availability", label: "Créneaux d'entretien" },
];

export default function AdminNav({ current }) {
  return (
    <div className="border-b border-gray-200 bg-gray-50">
      <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 py-2">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
              current === l.href ? "bg-ink text-white" : "bg-white text-gray-600 hover:bg-gray-100"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
