"use client";

import { useRef, useState } from "react";
import { sendMessage } from "@/app/messages/actions";
import { createClient } from "@/lib/supabase/client";

// Même principe que pour les rapports d'avancement : le document part
// directement du navigateur vers le stockage (pas de limite de 1 Mo du
// Server Action), et seul son chemin est transmis ensuite. Le trombone
// s'affiche dans toutes les discussions, y compris celles qui ne sont pas
// encore liées à un projet (ex : un client qui doit envoyer sa pièce
// d'identité à un professionnel avant même la création d'un projet) : le
// document est alors rangé par discussion plutôt que par projet.
export default function ConversationMessageForm({ conversationId, projectId, currentUserId }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const form = e.target;
    const content = form.content.value;
    const file = form.document?.files?.[0];

    if (!content.trim() && !(file && file.size > 0)) return;

    setSending(true);
    try {
      let documentUrl = null;
      let documentType = null;
      let documentBucket = null;
      if (file && file.size > 0) {
        const supabase = createClient();
        const ext = file.name.split(".").pop() || "bin";
        // Rangé par projet quand la discussion en a un (comme avant), sinon
        // par discussion — les deux cas ont leurs propres règles d'accès
        // côté stockage.
        documentBucket = projectId ? "project-deliverables" : "conversation-attachments";
        const folderId = projectId || conversationId;
        const path = `${folderId}/${currentUserId}/messages/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from(documentBucket)
          .upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw new Error(`Le document n'a pas pu être envoyé : ${uploadError.message}`);
        documentUrl = path;
        documentType = file.type;
      }

      const fd = new FormData();
      fd.set("conversationId", conversationId);
      fd.set("content", content);
      if (documentUrl) {
        fd.set("documentUrl", documentUrl);
        fd.set("documentType", documentType || "");
        fd.set("documentBucket", documentBucket);
      }
      await sendMessage(fd);
      formRef.current?.reset();
    } catch (err) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setSending(false);
      setError(err.message || "L'envoi a échoué, merci de réessayer.");
    }
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <form ref={formRef} onSubmit={handleSubmit} className="flex items-center gap-2">
        <label
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gray-100 text-sm hover:bg-gray-200"
          title="Joindre un document"
        >
          📎
          <input type="file" name="document" className="hidden" />
        </label>
        <input
          id="conversation-message-input"
          name="content"
          placeholder="Écrivez votre message..."
          className="w-full min-w-0 flex-1 rounded-full border border-gray-300 px-4 py-2.5"
        />
        <button
          type="submit"
          disabled={sending}
          aria-label="Envoyer"
          title="Envoyer"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {sending ? (
            <span className="text-xs">···</span>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 translate-x-[1px]">
              <path d="M3.4 20.6c-.3.1-.6.1-.8-.1-.3-.2-.4-.5-.3-.8l2-7.2-2-7.2c-.1-.3 0-.6.3-.8.2-.2.5-.2.8-.1l17.4 8.1c.3.1.4.4.4.6s-.2.5-.4.6L3.4 20.6zm1.4-7.1l12.9-.5-12.9-.5-1.4-5.1L18 12 4.4 17.6l1.4-4.1z" />
            </svg>
          )}
        </button>
      </form>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
