"use client";

import { useState, useEffect } from "react";
import { SINGLE_INSTALLMENT_TRADES, FINAL_DOCUMENT_TRADES, MIN_INSTALLMENTS_OTHER_TRADES, DEFAULT_MILESTONES_BY_TRADE } from "@/lib/constants";

export default function MilestoneBuilder({ trade, initialRows }) {
  const singleInstallmentDoc = SINGLE_INSTALLMENT_TRADES[trade]; // ex: "ACD" (Topographe)
  const isSingleInstallment = !!singleInstallmentDoc;
  // Architecture / Ingénieur génie civil : plusieurs étapes bien réelles,
  // mais PAS de minimum imposé de 5 — le nombre de versements (1, 2, 3...)
  // se négocie librement avec le professionnel.
  const finalDocumentLabel = FINAL_DOCUMENT_TRADES[trade];
  const isFlexibleMinimum = !!finalDocumentLabel;
  const defaultSchedule = DEFAULT_MILESTONES_BY_TRADE[trade]; // point de départ, toujours modifiable

  // initialRows : utilisé quand le professionnel corrige une proposition
  // déjà envoyée (après une demande de modification du client) — on
  // repart de ce qu'il avait déjà rempli, pas de l'exemple générique.
  const startingRows = initialRows && initialRows.length > 0 ? initialRows.map((r) => ({ ...r })) : null;

  // Livrable par défaut = le titre de l'étape (ex: "Esquisse" → livrable
  // attendu "Esquisse") — point de départ simple, toujours modifiable.
  const withDeliverable = (list) => list.map((r) => ({ deliverable: r.title, teamPhones: "", ...r }));

  const [rows, setRows] = useState(
    isSingleInstallment
      ? [{ title: `Livraison du ${singleInstallmentDoc}`, percentage: "100", deliverable: singleInstallmentDoc, teamPhones: "" }]
      : startingRows
        ? startingRows
        : defaultSchedule
          ? withDeliverable(defaultSchedule)
          : [
              { title: "", percentage: "", deliverable: "", teamPhones: "" },
              { title: "", percentage: "", deliverable: "", teamPhones: "" },
              { title: "", percentage: "", deliverable: "", teamPhones: "" },
              { title: "", percentage: "", deliverable: "", teamPhones: "" },
              { title: "", percentage: "", deliverable: "", teamPhones: "" },
            ]
  );

  // Si le métier change après coup (rare, mais par sécurité) — ne
  // s'applique pas quand on repart d'une proposition déjà remplie.
  useEffect(() => {
    if (startingRows) return;
    if (isSingleInstallment) {
      setRows([{ title: `Livraison du ${singleInstallmentDoc}`, percentage: "100", deliverable: singleInstallmentDoc, teamPhones: "" }]);
    } else if (defaultSchedule) {
      setRows(withDeliverable(defaultSchedule));
    }
  }, [trade]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateRow = (i, field, value) => {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  };

  const addRow = () => setRows((r) => [...r, { title: "", percentage: "", deliverable: "", teamPhones: "" }]);
  const canRemoveRow = (currentLength) =>
    !isSingleInstallment && (isFlexibleMinimum ? currentLength > 1 : currentLength > MIN_INSTALLMENTS_OTHER_TRADES);
  const removeRow = (i) => {
    if (canRemoveRow(rows.length)) {
      setRows((r) => r.filter((_, idx) => idx !== i));
    }
  };

  const total = rows.reduce((sum, r) => sum + (parseFloat(r.percentage) || 0), 0);

  // Une seule ligne de règle, selon le métier — pas de pavé de texte.
  const ruleText = isSingleInstallment
    ? `Paiement unique, à la livraison du ${singleInstallmentDoc}.`
    : isFlexibleMinimum
      ? `Plusieurs étapes réelles, la dernière étant le ${finalDocumentLabel}. Nombre d'étapes libre.`
      : `Au moins ${MIN_INSTALLMENTS_OTHER_TRADES} étapes requises pour ce métier.`;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label className="block text-sm font-medium">Échéancier de paiement</label>
        {defaultSchedule && !isSingleInstallment && (
          <button
            type="button"
            onClick={() => setRows(withDeliverable(defaultSchedule))}
            className="text-xs font-medium text-forest hover:underline"
          >
            Revenir à l'exemple
          </button>
        )}
      </div>
      <p className="mb-4 text-xs text-gray-500">{ruleText}</p>

      {/* Une étape = une carte, reliée à la suivante par une ligne
          verticale bien visible : on doit voir le processus descendre,
          pas une grille resserrée illisible sur téléphone. */}
      <div className="flex flex-col">
        {rows.map((row, i) => {
          const isLast = i === rows.length - 1;
          return (
            <div key={i} className="flex gap-3">
              <div className="flex w-9 shrink-0 flex-col items-center">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white shadow-sm">
                  {i + 1}
                </div>
                {!isLast && <div className="mt-1 w-0.5 flex-1 bg-gray-200" />}
              </div>

              <div className="flex-1 pb-6">
                <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-card">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Étape {i + 1}</span>
                    {canRemoveRow(rows.length) && (
                      <button
                        type="button"
                        onClick={() => removeRow(i)}
                        aria-label="Supprimer cette étape"
                        className="text-gray-400 hover:text-brand"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex flex-col gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">Titre de l'étape</label>
                      <input
                        name="milestoneTitle"
                        value={row.title}
                        onChange={(e) => updateRow(i, "title", e.target.value)}
                        required
                        readOnly={isSingleInstallment}
                        placeholder="ex: Fondations terminées"
                        className={`w-full rounded-md border border-gray-300 p-2 text-sm ${isSingleInstallment ? "bg-gray-50" : ""}`}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">Pourcentage du montant total</label>
                      <div className="relative">
                        <input
                          name="milestonePercentage"
                          type="number"
                          min="0"
                          max="100"
                          step="0.1"
                          value={row.percentage}
                          onChange={(e) => updateRow(i, "percentage", e.target.value)}
                          required
                          readOnly={isSingleInstallment}
                          placeholder="%"
                          className={`w-28 rounded-md border border-gray-300 p-2 text-sm ${isSingleInstallment ? "bg-gray-50" : ""}`}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-brand">Livrable(s), séparés par une virgule</label>
                      <input
                        name="milestoneDeliverable"
                        value={row.deliverable || ""}
                        onChange={(e) => updateRow(i, "deliverable", e.target.value)}
                        required
                        placeholder="ex: plan d'esquisse signé, photos du terrain"
                        title="Plusieurs livrables ? Séparez-les par une virgule."
                        className="w-full rounded-md border border-gray-300 p-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-gray-600">Équipe (téléphones, optionnel)</label>
                      <input
                        name="milestoneTeamPhones"
                        value={row.teamPhones || ""}
                        onChange={(e) => updateRow(i, "teamPhones", e.target.value)}
                        placeholder="ex: 0701020304, 0709998888"
                        className="w-full rounded-md border border-gray-300 p-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {!isSingleInstallment && (
        <button type="button" onClick={addRow} className="mb-2 ml-12 text-sm font-medium text-forest hover:underline">
          + Ajouter une étape
        </button>
      )}

      <p className={`ml-12 text-xs ${total === 100 ? "text-forest" : "text-brand"}`}>
        Total : {total}% {total !== 100 && ", doit être égal à 100%"}
        {!isSingleInstallment && !isFlexibleMinimum && rows.length < MIN_INSTALLMENTS_OTHER_TRADES && (
          <span className="ml-2">, minimum {MIN_INSTALLMENTS_OTHER_TRADES} étapes</span>
        )}
      </p>
    </div>
  );
}
