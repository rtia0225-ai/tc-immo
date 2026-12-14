"use client";

import { useState } from "react";
import Link from "next/link";
import ProjectJourney from "@/components/ProjectJourney";
import { CONSTRUCTION_SERVICES } from "@/lib/constants";

// Bulle d'un arrêt du fil horizontal — factorisé pour servir à la fois au
// fil principal (un arrêt par intervenant) et au fil interne de
// l'architecte/ingénieur (mission vs suivi de chantier), avec exactement
// le même rendu visuel.
function StopBubble({ label, isOpen, status, onClick, isLast }) {
  return (
    <div className="flex shrink-0 items-start">
      <button type="button" onClick={onClick} className="flex flex-col items-center gap-1 px-1.5 pt-1">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition ${
            status === "done"
              ? "bg-forest text-white shadow-sm"
              : status === "active" || status === undefined
                ? `bg-brand text-white shadow-sm ${isOpen ? "ring-4 ring-brand/20" : ""}`
                : "border-2 border-dashed border-gray-300 bg-white text-gray-400"
          }`}
          title={label}
        >
          {status === "done" ? "✓" : (label || "?").slice(0, 1).toUpperCase()}
        </div>
        <span
          className={`max-w-[76px] truncate text-center text-[10px] font-semibold leading-tight ${
            isOpen ? "text-ink" : status === "upcoming" ? "text-gray-300" : "text-gray-400"
          }`}
        >
          {label}
        </span>
      </button>
      {!isLast && (
        <div
          className={`mt-5 h-0.5 w-6 shrink-0 sm:w-12 ${
            status === "done" ? "bg-forest" : "border-t-2 border-dashed border-gray-300"
          }`}
        />
      )}
    </div>
  );
}

// Suivi de chantier (gros œuvre) d'un architecte/ingénieur : son propre
// échéancier, à part de ses honoraires. Par défaut une seule étape
// ("Gros œuvre"), renommable ; s'il en a ajouté d'autres, un sélecteur
// horizontal permet de passer de l'une à l'autre (cf. execution-schedule).
function ExecutionStopContent({ projectId, currency, executionMilestones }) {
  const withPhase = (executionMilestones || []).map((m) => ({ ...m, phase: m.phase || "Gros œuvre" }));
  const phases = [];
  withPhase.forEach((m) => {
    if (!phases.includes(m.phase)) phases.push(m.phase);
  });
  const hasMultiplePhases = phases.length > 1;
  const [activePhase, setActivePhase] = useState(phases[phases.length - 1] || null);
  const visible = hasMultiplePhases ? withPhase.filter((m) => m.phase === activePhase) : withPhase;

  return (
    <div>
      {hasMultiplePhases && (
        <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
          {phases.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setActivePhase(p)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                p === activePhase ? "bg-brand text-white" : "bg-gray-100 text-gray-500"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {visible.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {visible.map((m) => (
            <li key={m.id} className="flex items-center justify-between rounded-lg bg-gray-50 p-3 text-sm">
              <div>
                <p className="font-semibold text-ink">{m.title}</p>
                <p className="text-gray-500">
                  {m.payment_percentage}% · {Number(m.amount || 0).toLocaleString("fr-FR")} {currency || "XOF"}
                  {m.paid_at ? " · Payé" : " · En attente de paiement"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500">Aucune étape déclarée pour l'instant.</p>
      )}

      <Link
        href={`/projects/${projectId}/execution-schedule`}
        className="mt-4 inline-block rounded-md bg-forest px-3 py-2 text-xs font-bold text-white hover:opacity-90"
      >
        {executionMilestones?.length > 0 ? "Modifier l'échéancier d'exécution" : "Remplir l'échéancier d'exécution"}
      </Link>
    </div>
  );
}

// Vue de l'architecte/ingénieur sur sa propre mission quand il fait aussi
// le suivi de chantier : deux bulles horizontales côte à côte (sa
// mission, puis son suivi de chantier), jamais un bloc en dessous de
// l'autre. Demande de Rose du 14/12/2026.
function ArtisanStopsRoadmap({ trade, journeyProps, execution }) {
  const [openIndex, setOpenIndex] = useState(0);
  const stops = [
    { key: "mission", label: trade || "Mission" },
    { key: "execution", label: "Suivi de chantier" },
  ];

  return (
    <div>
      <div className="flex items-start gap-0 overflow-x-auto pb-1">
        {stops.map((s, i) => (
          <StopBubble
            key={s.key}
            label={s.label}
            isOpen={i === openIndex}
            onClick={() => setOpenIndex(i)}
            isLast={i === stops.length - 1}
          />
        ))}
      </div>
      <div className="mt-4">
        {openIndex === 0 ? <ProjectJourney {...journeyProps} /> : <ExecutionStopContent {...execution} />}
      </div>
    </div>
  );
}

// Statut d'un intervenant sur le fil horizontal : "upcoming" (contrat pas
// encore signé, rien à voir pour l'instant), "done" (toutes ses étapes
// payées) ou "active" (en cours).
function statusOf(a) {
  if (!a.contractSignedAt) return "upcoming";
  const ms = a.milestones || [];
  if (ms.length > 0 && ms.every((m) => m.paid_at)) return "done";
  return "active";
}

// Vu par le CLIENT (ou un admin) : un seul fil, horizontal d'abord — un
// arrêt par intervenant (architecte, ingénieur, technicien, chef de
// chantier...), dans l'ordre réel du chantier — puis vertical une fois
// qu'on clique sur l'un d'eux, pour voir son détail (contrat, étapes,
// paiements, rendez-vous, documents).
//
// Vu par un PROFESSIONNEL (isArtisanViewer) : pas d'autres intervenants à
// voir ou à deviner — uniquement sa propre mission. Pour voir qui sont
// les autres intervenants et leur parler, c'est la liste des participants
// au-dessus (sur la page projet) qui sert à ça, pas ici. S'il fait aussi
// le suivi de chantier (myExecution fourni), sa mission et son suivi de
// chantier sont deux bulles horizontales côte à côte, jamais un bloc sous
// l'autre (cf. ArtisanStopsRoadmap — demande de Rose du 14/12/2026).
export default function ProjectRoadmap({ artisans, defaultOpenArtisanId, viewerId, isArtisanViewer, myExecution }) {
  const ordered = [...(artisans || [])].sort((a, b) => {
    const ia = CONSTRUCTION_SERVICES.indexOf(a.trade);
    const ib = CONSTRUCTION_SERVICES.indexOf(b.trade);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

  if (ordered.length === 0) return null;

  if (isArtisanViewer) {
    const mine = ordered.find((a) => a.artisanId === viewerId);
    if (!mine) return null;
    if (myExecution) {
      return <ArtisanStopsRoadmap trade={mine.trade} journeyProps={mine.journeyProps} execution={myExecution} />;
    }
    return <ProjectJourney key={mine.artisanId} {...mine.journeyProps} />;
  }

  const statuses = ordered.map(statusOf);
  const defaultOpenFromProp = defaultOpenArtisanId
    ? ordered.findIndex((a) => a.artisanId === defaultOpenArtisanId)
    : -1;
  const firstActive = statuses.findIndex((s) => s === "active");
  const initialOpen = defaultOpenFromProp !== -1 ? defaultOpenFromProp : firstActive !== -1 ? firstActive : 0;

  const [openIndex, setOpenIndex] = useState(initialOpen);

  return (
    <div>
      {/* Fil horizontal : un arrêt par intervenant */}
      <div className="flex items-start gap-0 overflow-x-auto pb-1">
        {ordered.map((a, i) => (
          <StopBubble
            key={a.artisanId}
            label={a.trade}
            isOpen={i === openIndex}
            status={statuses[i]}
            onClick={() => setOpenIndex(i)}
            isLast={i === ordered.length - 1}
          />
        ))}
      </div>

      {/* Détail vertical de l'intervenant sélectionné. Filet de sécurité :
          si openIndex ne correspond plus à rien (ex: état d'un précédent
          projet réutilisé sans remonter le composant), on retombe sur le
          premier intervenant plutôt que de n'afficher aucun détail. */}
      {(ordered[openIndex] || ordered[0]) && (
        <div className="mt-4">
          <ProjectJourney
            key={(ordered[openIndex] || ordered[0]).artisanId}
            {...(ordered[openIndex] || ordered[0]).journeyProps}
          />
        </div>
      )}
    </div>
  );
}
