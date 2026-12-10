"use client";

import { useState } from "react";
import { addConversationParticipant, removeConversationParticipant, startVideoCall, scheduleVideoMeeting } from "@/app/messages/actions";

// Le haut de l'espace : qui est là (avec un + direct pour ajouter un
// professionnel du projet qui n'y est pas encore, ou un 📞 pour afficher
// son contact s'il y est déjà), puis trois grosses actions — converser,
// prendre rendez-vous en visio, appeler en visio — qui concernent tout
// le monde présent dans l'espace, pas juste une personne.
export default function ConversationSpacePanel({ conversationId, professionals, isClientViewer, isSimulation }) {
  const [revealedId, setRevealedId] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);
  const [showCallLink, setShowCallLink] = useState(false);

  return (
    <div className="mb-4 flex flex-col gap-4">
      {professionals.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {professionals.map((p) => (
            <div key={p.id} className="flex w-20 flex-col items-center gap-1">
              <div className="relative">
                {p.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.avatarUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-400">
                    {p.name?.slice(0, 2).toUpperCase()}
                  </div>
                )}
                {p.inConversation ? (
                  <>
                    {/* Ni le client (son numéro ne doit jamais être exposé par ce
                        bouton — même logique que le filtre anti-coordonnées dans
                        les messages), ni un viewer client (il n'a pas droit à
                        cette fonctionnalité) ne voient le 📞. */}
                    {!isClientViewer && !p.isClient && (
                      <button
                        type="button"
                        onClick={() => setRevealedId(revealedId === p.id ? null : p.id)}
                        title="Afficher le contact"
                        className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm shadow"
                      >
                        📞
                      </button>
                    )}
                    <form action={removeConversationParticipant} className="absolute -top-1 -right-1">
                      <input type="hidden" name="conversationId" value={conversationId} />
                      <input type="hidden" name="userId" value={p.id} />
                      <button
                        type="submit"
                        title={`Retirer ${p.name || "ce professionnel"} de la discussion`}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-gray-400 shadow hover:text-red-500"
                      >
                        ✕
                      </button>
                    </form>
                  </>
                ) : (
                  <form action={addConversationParticipant} className="absolute -bottom-1 -right-1">
                    <input type="hidden" name="conversationId" value={conversationId} />
                    <input type="hidden" name="userId" value={p.id} />
                    <button
                      type="submit"
                      title={`Ajouter ${p.name || "ce professionnel"}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-base font-bold text-white shadow"
                    >
                      +
                    </button>
                  </form>
                )}
              </div>
              <p className="w-full truncate text-center text-[11px] font-semibold leading-tight text-ink">{p.name}</p>
              <p className="w-full truncate text-center text-[10px] text-gray-400">{p.trade}</p>
              {revealedId === p.id && (
                p.phone ? (
                  <a href={`tel:${p.phone}`} className="text-[11px] font-bold text-brand underline">
                    {p.phone}
                  </a>
                ) : (
                  <span className="text-[10px] text-gray-400">Pas de numéro</span>
                )
              )}
            </div>
          ))}
        </div>
      )}

      {/* Rappel destiné aux professionnels uniquement : il parle des
          documents du client (pas à montrer au client lui-même) et des
          échanges entre professionnels (contacts, rencontres) — rien de
          tout ça ne regarde le client. */}
      {!isClientViewer && (
        <p className="rounded-lg bg-gray-50 px-3 py-2 text-[11px] text-gray-400">
          ℹ️ Les documents du client restent sur la plateforme (pas de partage par WhatsApp ou e-mail). Les appels et rencontres entre professionnels restent bien sûr possibles.
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => document.getElementById("conversation-message-input")?.focus()}
          className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 hover:bg-gray-100"
        >
          <span className="text-2xl" aria-hidden>💬</span>
          <span className="text-xs font-semibold text-ink">Converser</span>
        </button>
        {/* Rendez-vous/Appeler (lien de visio ad hoc) : pas encore ouverts
            au client (demande de Rose du 10/12/2026), et sans objet dans
            une simulation — l'IA propose ses propres créneaux fictifs via
            la page /appointments, un vrai lien de visio ne servirait à
            rien en face d'un bot. */}
        {!isClientViewer && !isSimulation && (
          <button
            type="button"
            onClick={() => setShowSchedule((s) => !s)}
            className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 hover:bg-gray-100"
          >
            <span className="text-2xl" aria-hidden>📅</span>
            <span className="text-xs font-semibold text-ink">Rendez-vous</span>
          </button>
        )}
        {!isClientViewer && !isSimulation && (
          <button
            type="button"
            onClick={() => setShowCallLink((s) => !s)}
            className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-gray-50 py-3 hover:bg-gray-100"
          >
            <span className="text-2xl" aria-hidden>📞</span>
            <span className="text-xs font-semibold text-ink">Appeler</span>
          </button>
        )}
      </div>

      {showCallLink && (
        <form action={startVideoCall} className="flex flex-col gap-1 rounded-xl bg-gray-50 p-3">
          <input type="hidden" name="conversationId" value={conversationId} />
          <div className="flex items-center gap-2">
            <input
              type="url"
              name="videoLink"
              required
              placeholder="Colle ton lien Google Meet (meet.google.com/...)"
              className="flex-1 rounded-lg border border-gray-300 p-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand-dark">
              Lancer
            </button>
          </div>
          <p className="text-[11px] text-gray-400">
            Crée d'abord ton lien sur meet.google.com, puis colle-le ici.
          </p>
        </form>
      )}

      {showSchedule && (
        <form action={scheduleVideoMeeting} className="flex flex-col gap-1 rounded-xl bg-gray-50 p-3">
          <input type="hidden" name="conversationId" value={conversationId} />
          <input
            type="url"
            name="videoLink"
            required
            placeholder="Colle ton lien Google Meet (meet.google.com/...)"
            className="rounded-lg border border-gray-300 p-2 text-sm"
          />
          <div className="flex items-center gap-2">
            <input
              type="datetime-local"
              name="scheduledAt"
              required
              className="flex-1 rounded-lg border border-gray-300 p-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand-dark">
              Inviter
            </button>
          </div>
          <p className="text-[11px] text-gray-400">
            Crée d'abord ton lien sur meet.google.com, puis colle-le ici.
          </p>
        </form>
      )}
    </div>
  );
}
