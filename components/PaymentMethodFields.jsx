"use client";

import { useState } from "react";
import { MOBILE_MONEY_OPERATORS } from "@/lib/constants";

// Un seul sélecteur de moyen de paiement (Mobile Money ou compte
// bancaire) : les champs affichés changent selon le choix, au lieu
// d'avoir deux blocs toujours visibles l'un sous l'autre.
export default function PaymentMethodFields({
  defaultOperator,
  defaultNumber,
  defaultBankName,
  defaultBankAccountNumber,
  bankFieldsDisabled = false,
  required = false,
}) {
  const [method, setMethod] = useState(defaultOperator || "");
  const isBank = method === "Compte bancaire";

  return (
    <div className="grid grid-cols-2 gap-2">
      <select
        name="mobileMoneyOperator"
        value={method}
        required={required}
        onChange={(e) => setMethod(e.target.value)}
        className="rounded-lg border border-gray-300 p-2"
      >
        <option value="" disabled>Choisir</option>
        {MOBILE_MONEY_OPERATORS.map((op) => (
          <option key={op} value={op}>{op}</option>
        ))}
        <option value="Compte bancaire">Compte bancaire</option>
      </select>

      {isBank ? (
        <input
          name="bankAccountNumber"
          defaultValue={defaultBankAccountNumber || ""}
          placeholder="N° de compte / IBAN"
          required={required}
          disabled={bankFieldsDisabled}
          className="rounded-lg border border-gray-300 p-2 disabled:bg-gray-100 disabled:text-gray-400"
        />
      ) : (
        <input
          name="mobileMoneyNumber"
          defaultValue={defaultNumber || ""}
          placeholder="Numéro"
          required={required}
          className="rounded-lg border border-gray-300 p-2"
        />
      )}

      {isBank && (
        <input
          name="bankName"
          defaultValue={defaultBankName || ""}
          placeholder="Nom de la banque"
          required={required}
          disabled={bankFieldsDisabled}
          className="col-span-2 rounded-lg border border-gray-300 p-2 disabled:bg-gray-100 disabled:text-gray-400"
        />
      )}
    </div>
  );
}
