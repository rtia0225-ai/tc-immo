"use client";

import { useState } from "react";

// Honoraires de consultation préalable (devis, renseignements), que
// l'Architecte ou l'Ingénieur peut proposer gratuitement ou à un prix
// qu'il fixe librement (cf. article 6.3 des contrats de partenariat).
// Demande de Rose du 14/12/2026 : champ simple, montant en FCFA.
export default function ConsultationFeeField({ defaultValue }) {
  const [isPaid, setIsPaid] = useState(Boolean(defaultValue));

  return (
    <div>
      <label className="mb-2 block text-sm font-medium">Consultation préalable (devis, renseignements)</label>
      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="consultationFeeType"
            value="free"
            checked={!isPaid}
            onChange={() => setIsPaid(false)}
          />
          Gratuite
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="consultationFeeType"
            value="paid"
            checked={isPaid}
            onChange={() => setIsPaid(true)}
          />
          Payante
        </label>
      </div>
      {isPaid && (
        <div className="mt-2">
          <input
            type="number"
            name="consultationFee"
            min="0"
            step="1"
            defaultValue={defaultValue || ""}
            placeholder="Montant en FCFA"
            className="w-full rounded-lg border border-gray-300 p-2"
          />
        </div>
      )}
    </div>
  );
}
