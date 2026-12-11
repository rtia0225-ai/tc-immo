// Ordre de priorité des métiers dans les listes de professionnels
// (demande de Rose du 11/12/2026) : les chefs de chantier, architectes,
// gros-œuvre et ingénieurs sont les plus importants sur la plateforme et
// doivent toujours remonter en premier, dans cet ordre précis. Les
// maçons, eux, doivent toujours être relégués en toute dernière
// position, après tous les autres métiers.
const TOP_TRADES = ["Chef de chantier", "Architecture", "Gros-œuvre", "Ingénieur génie civil"];
const BOTTOM_TRADE = "Maçonnerie";

export function tradeRank(trade) {
  const topIndex = TOP_TRADES.indexOf(trade);
  if (topIndex !== -1) return topIndex; // 0..3, dans l'ordre ci-dessus
  if (trade === BOTTOM_TRADE) return 1000; // toujours en dernier
  return 500; // tous les autres métiers, entre les deux
}

// Trie une liste d'artisans par priorité de métier, en conservant l'ordre
// relatif déjà en place (featured/vérifié/etc.) au sein d'un même métier
// (tri stable).
export function sortByTradePriority(list) {
  return [...list].sort((a, b) => tradeRank(a.trade) - tradeRank(b.trade));
}
