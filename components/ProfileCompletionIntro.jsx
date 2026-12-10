"use client";

import { useEffect, useState } from "react";

// Pop-up ponctuel expliquant le système de points (demande de Rose du
// 10/12/2026) : s'affiche une seule fois (mémorisé dans le navigateur),
// puis disparaît tout seul. Volontairement court — pas un commentaire
// d'interface permanent.
const STORAGE_KEY = "tcimmo_seen_points_intro";

export default function ProfileCompletionIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let alreadySeen = true;
    try {
      alreadySeen = Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      alreadySeen = true;
    }
    if (alreadySeen) return undefined;

    setVisible(true);
    const timer = setTimeout(() => dismiss(), 7000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Navigateur en navigation privée ou stockage bloqué : tant pis,
      // le message réapparaîtra, ce n'est pas grave.
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-2xl sm:bottom-6 sm:left-auto sm:right-6 sm:w-80">
      <button
        type="button"
        onClick={dismiss}
        aria-label="Fermer"
        className="absolute right-2 top-2 text-white/60 hover:text-white"
      >
        ✕
      </button>
      <p className="pr-4">
        ✨ Photo de profil, description complète et photos de réalisations : plus vous complétez, plus vous gagnez de points et plus vous avez de chances d&apos;être recommandé aux clients.
      </p>
    </div>
  );
}
