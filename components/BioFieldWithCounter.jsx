"use client";

import { useState } from "react";
import { countWords, minBioWordsForTrade } from "@/lib/profileCompletion";

// Même compteur de mots que sur le formulaire d'inscription
// (ArtisanRegistrationExtras.jsx), pour le champ Description de "Mon
// profil" (édition d'un profil déjà existant). Demande de Rose du
// 14/12/2026 : "il faut mettre un compteur au niveau des mots".
export default function BioFieldWithCounter({ trade, defaultValue, placeholder }) {
  const [bio, setBio] = useState(defaultValue || "");
  const requiredBioWords = minBioWordsForTrade(trade);
  const bioWordCount = countWords(bio);
  const bioHasEnoughWords = bioWordCount >= requiredBioWords;

  return (
    <>
      <textarea
        name="bio"
        rows={6}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 p-2"
      />
      <p className={`mt-1 text-xs ${bioHasEnoughWords ? "text-forest" : "text-gray-500"}`}>
        {bioWordCount} / {requiredBioWords} mots minimum
      </p>
    </>
  );
}
