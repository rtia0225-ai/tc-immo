"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Version générique de DirectDocumentUploadForm : même principe (le
// fichier part directement du navigateur vers le stockage, un seul
// trajet, au lieu de repasser une seconde fois par le serveur du site),
// mais pour n'importe quel bucket et avec gestion de plusieurs fichiers
// à la fois (photos/vidéos de réalisations).
//
// cf. demande de Rose du 2026-12-06 : "je ne veux pas que tu me règles un
// problème spécifique [...] je parle de la vitesse de manière générale" —
// cette lenteur (double trajet) touchait la photo de profil et les
// photos de réalisations exactement comme elle touchait la pièce
// d'identité ; même cause, même correctif, un seul composant.
// Construit le chemin de destination pour les cas standards, à partir de
// valeurs simples (chaînes/nombres) plutôt que d'une fonction : une
// fonction ne peut pas traverser la frontière serveur/client de Next.js
// (une Page qui n'est pas "use client" ne peut pas passer de fonction en
// prop à ce composant) — cf. bug signalé par Rose le 08/12/2026, la page
// "Mon profil" ne s'affichait plus du tout à cause de ça.
function buildPathFromSpec(spec, file, index, authUserId) {
  const ext = file.name.split(".").pop() || "jpg";
  const rand = () => Math.random().toString(36).slice(2, 8);
  switch (spec.kind) {
    case "avatar":
      return `${authUserId}/avatar.${ext}`;
    case "artisanPhoto":
      return `${authUserId}/${Date.now()}-${rand()}.${ext}`;
    case "deliverable":
      return `${spec.projectId}/${authUserId}/${spec.milestoneId}-${Date.now()}-${index}-${rand()}.${ext}`;
    default:
      throw new Error(`pathSpec.kind inconnu : ${spec.kind}`);
  }
}

export default function DirectUploadForm({
  finalizeAction,
  fileFieldName,
  bucket,
  buildPath, // (file, index, authUserId) => chemin — utilisable seulement depuis un composant déjà "use client" (jamais depuis une Page/un Server Component)
  pathSpec, // { kind, ...valeurs simples } — à utiliser depuis une Page/un Server Component, cf. buildPathFromSpec ci-dessus
  multiple = false,
  maxFiles, // optionnel : tronque silencieusement au-delà (ex: quota de photos)
  returnTo,
  children,
  submitLabel = "Envoyer",
  submitClassName = "",
  className = "flex items-center gap-2",
  showSubmitButton = true, // false quand le champ fichier s'auto-soumet déjà (FileInputButton autoSubmit)
  onSkipped, // optionnel : prévenu avec le nombre de fichiers tronqués par maxFiles
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const form = e.target;
    const fileList = form[fileFieldName]?.files;
    let files = fileList ? Array.from(fileList) : [];
    if (files.length === 0) {
      setError("Aucun fichier sélectionné");
      return;
    }

    if (typeof maxFiles === "number" && files.length > maxFiles) {
      const skipped = files.length - maxFiles;
      files = files.slice(0, Math.max(maxFiles, 0));
      onSkipped?.(skipped);
      if (files.length === 0) return;
    }

    setSending(true);
    try {
      const supabase = createClient();
      // Certains chemins de stockage exigent l'identifiant de l'utilisateur
      // connecté (règles de sécurité du bucket) sans que la page l'ait déjà
      // sous la main (ex : le schéma d'un chantier, où seul le projet est
      // connu côté serveur) : on le récupère ici une fois pour toutes et on
      // le passe à buildPath.
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      const uploaded = await Promise.all(
        files.map(async (file, i) => {
          const path = buildPath ? buildPath(file, i, authUser?.id) : buildPathFromSpec(pathSpec, file, i, authUser?.id);
          const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(path, file, { contentType: file.type, upsert: true });
          if (uploadError) throw new Error(uploadError.message);
          return { path, type: file.type };
        })
      );

      const fd = new FormData(form);
      fd.delete(fileFieldName);
      if (multiple) {
        fd.set("documentUrls", JSON.stringify(uploaded));
      } else {
        fd.set("documentUrl", uploaded[0].path);
      }
      if (returnTo) fd.set("returnTo", returnTo);
      await finalizeAction(fd);
    } catch (err) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setSending(false);
      setError(err.message || "L'envoi a échoué, merci de réessayer.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      {children}
      {showSubmitButton && (
        <button type="submit" disabled={sending} className={submitClassName}>
          {sending ? "Envoi en cours…" : submitLabel}
        </button>
      )}
      {sending && !showSubmitButton && <span className="text-xs text-gray-500">Envoi en cours…</span>}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}
