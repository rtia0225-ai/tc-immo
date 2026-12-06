"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Même principe que pour les pièces jointes de messagerie : le fichier part
// directement du navigateur vers le stockage (un seul trajet), au lieu de
// passer par le serveur du site puis d'être renvoyé une seconde fois vers
// le stockage — ce double trajet rendait l'envoi d'une pièce d'identité ou
// d'un document professionnel nettement plus lent qu'il ne devrait l'être
// (cf. demande de Rose du 2026-12-06 : "je veux que tout soit rapide").
// Le Server Action passé en `finalizeAction` ne reçoit donc plus jamais le
// fichier lui-même, seulement son chemin de destination une fois envoyé.
export default function DirectDocumentUploadForm({
  finalizeAction,
  fileFieldName,
  pathSuffix,
  userId,
  returnTo,
  blocked = false,
  blockedMessage = "Pas encore disponible, ce sera possible bientôt.",
  children,
  submitLabel = "Envoyer",
  submitClassName = "",
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Rien n'est envoyé, même pas vers le stockage, tant que c'est gelé :
    // inutile de faire attendre quelqu'un dont l'envoi sera de toute façon
    // refusé à l'étape suivante.
    if (blocked) {
      setError(blockedMessage);
      return;
    }

    const form = e.target;
    const file = form[fileFieldName]?.files?.[0];
    if (!file || file.size === 0) {
      setError("Aucun fichier sélectionné");
      return;
    }

    setSending(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${userId}/${pathSuffix}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("id-documents")
        .upload(path, file, { contentType: file.type, upsert: true });
      if (uploadError) throw new Error(uploadError.message);

      const fd = new FormData(form);
      fd.set("documentUrl", path);
      fd.set("returnTo", returnTo);
      await finalizeAction(fd);
    } catch (err) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setSending(false);
      setError(err.message || "L'envoi a échoué, merci de réessayer.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      {children}
      <button
        type="submit"
        disabled={sending || blocked}
        className={submitClassName}
      >
        {sending ? "Envoi en cours…" : submitLabel}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}
