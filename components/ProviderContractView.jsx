"use client";

import { useMemo, useState } from "react";
import { providerContractParagraphs } from "@/lib/providerContracts";
import NdaDocument from "@/components/NdaDocument";
import ProviderContractSignForm from "@/components/ProviderContractSignForm";

// Avant (bug signalé par Rose le 08/12/2026) : le contrat affiché au
// professionnel contenait des pointillés statiques à la place de son nom,
// qu'il n'avait aucun moyen de remplir — il signait donc un contrat où son
// nom n'apparaissait jamais. On lui demande maintenant son nom complet en
// premier, avant même de lire le contrat, et ce nom remplit le document en
// direct au fur et à mesure qu'il tape. Le même nom est réutilisé pour la
// signature plus bas (un seul champ, jamais demandé deux fois).
export default function ProviderContractView({ token, trade }) {
  const [fullName, setFullName] = useState("");

  const paragraphs = useMemo(() => providerContractParagraphs(trade, fullName.trim()), [trade, fullName]);

  return (
    <div>
      <div className="rounded-lg bg-white shadow-card p-5">
        <label htmlFor="provider-full-name" className="block text-sm font-medium">
          Votre nom complet
        </label>
        <input
          id="provider-full-name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Votre nom et prénom"
          className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm"
        />
        <p className="mt-1 text-xs text-gray-400">
          Il remplace les pointillés dans le contrat ci-dessous au fur et à mesure que vous tapez.
        </p>
      </div>

      <div className="mt-4">
        <NdaDocument paragraphs={paragraphs} />
      </div>

      <ProviderContractSignForm token={token} trade={trade} fullName={fullName} />
    </div>
  );
}
