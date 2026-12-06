// Avertissement affiché UNIQUEMENT aux comptes de test (testeur ou
// profil professionnel test), uniquement aux endroits où on demande une
// information sensible (pièce d'identité, moyen de paiement) — pas
// ailleurs sur le site. Cf. demande de Rose du 2026-12-06 : rappeler
// clairement que n'importe quelle valeur peut être saisie, et qu'il ne
// faut surtout pas mettre de vraies informations personnelles.
export default function TestAccountNotice() {
  return (
    <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
      ⚠️ Compte de test : vous pouvez saisir n'importe quelle valeur ici (même fictive). Ne mettez surtout pas vos vraies informations personnelles.
    </p>
  );
}
