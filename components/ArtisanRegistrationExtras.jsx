"use client";

import { useState } from "react";
import TradeAndServices from "@/components/TradeAndServices";
import InterviewSlotPicker from "@/components/InterviewSlotPicker";
import RecruiterSelect from "@/components/RecruiterSelect";
import PaymentMethodFields from "@/components/PaymentMethodFields";
import { EMERGENCY_CONTACT_TRADES, SENSITIVE_PROFILE_DATA_DISABLED, BIO_EXAMPLES } from "@/lib/constants";
import { countWords, minBioWordsForTrade } from "@/lib/profileCompletion";

// Regroupe tous les champs d'inscription professionnel : le contact d'un
// proche (demandé le 08/12/2026 — Rose ne veut plus ça pour les
// architectes et les ingénieurs, seuls les techniciens/chefs de chantier,
// qui vont sur le chantier, en ont besoin, d'où la dépendance au métier
// choisi juste en dessous), le moyen de paiement, le technicien
// recommandeur, le choix du métier lui-même et l'étape d'entretien visio.
// Tout regroupé ici (plutôt que séparé comme avant entre deux blocs de la
// page) car le contact d'un proche a maintenant besoin de connaître le
// métier choisi plus bas dans le formulaire.
// Une Server Component (la page) ne peut pas passer de fonction en
// "children" à une Client Component (erreur "Functions cannot be passed
// directly to Client Components") : le champ Description, qui dépend du
// métier choisi plus bas dans le même formulaire, est donc géré ici
// directement plutôt que via un children(trade) — bug du 14/12/2026,
// repéré par Rose au premier essai sur le formulaire d'inscription.
export default function ArtisanRegistrationExtras({ technicians, interviewSlots, skipInterview, beforeDescription, afterDescription }) {
  const [trade, setTrade] = useState("");
  const [bio, setBio] = useState("");

  const needsEmergencyContact = EMERGENCY_CONTACT_TRADES.includes(trade);
  const requiredBioWords = minBioWordsForTrade(trade);
  const bioWordCount = countWords(bio);
  const bioHasEnoughWords = bioWordCount >= requiredBioWords;
  // Un lien d'invitation envoyé par Rose signifie qu'elle a déjà
  // rencontré/validé la personne : pas besoin de repasser par la prise de
  // rendez-vous visio.
  const requiresInterview = !skipInterview && trade && trade !== "Maçonnerie";

  return (
    <>
      <div className="flex flex-col gap-4 border-t border-gray-100 pt-6">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-400">Informations privées</p>

        {needsEmergencyContact && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Contact d&apos;un proche</label>
              <input name="emergencyContactName" required placeholder="Nom" className="w-full rounded-lg border border-gray-300 p-2" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Téléphone du proche</label>
              <input name="emergencyContactPhone" required placeholder="Téléphone" className="w-full rounded-lg border border-gray-300 p-2" />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">Comment recevoir vos paiements</label>
          <PaymentMethodFields required bankFieldsDisabled={SENSITIVE_PROFILE_DATA_DISABLED} />
        </div>

        {technicians.length > 0 && (
          <div>
            <label className="mb-1 block text-sm font-medium">
              Technicien qui vous a recommandé (si applicable)
            </label>
            <RecruiterSelect technicians={technicians} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 border-t border-gray-100 pt-6">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-400">Profil visible par les clients</p>

        <TradeAndServices onTradeChange={setTrade} />
        {requiresInterview && <InterviewSlotPicker slots={interviewSlots} />}
        {beforeDescription}

        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea
            name="bio"
            rows={5}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={BIO_EXAMPLES[trade] || BIO_EXAMPLES.default}
            className="w-full rounded-lg border border-gray-300 p-2"
          />
          <p className={`mt-1 text-xs ${bioHasEnoughWords ? "text-forest" : "text-gray-500"}`}>
            {bioWordCount} / {requiredBioWords} mots minimum
          </p>
        </div>

        {afterDescription}
      </div>
    </>
  );
}
