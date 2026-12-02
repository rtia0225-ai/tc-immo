import { createClient } from "@/lib/supabase/server";

const BASE_URL = "https://www.tcholding-immo.com";

export default async function sitemap() {
  const supabase = createClient();

  const { data: artisans } = await supabase
    .from("artisan_profiles")
    .select("id, profiles ( is_test_bot )")
    .eq("is_suspended", false);
  // Les comptes "professionnels de test" (liens testeurs) ne doivent
  // jamais être indexés par les moteurs de recherche.
  const realArtisans = (artisans || []).filter((a) => !a.profiles?.is_test_bot);

  const { data: ressources } = await supabase
    .from("page_sections")
    .select("id")
    .eq("page", "ressources");

  const staticPages = [
    { url: `${BASE_URL}/`, priority: 1 },
    { url: `${BASE_URL}/artisans`, priority: 0.9 },
    { url: `${BASE_URL}/comment-ca-marche`, priority: 0.8 },
    { url: `${BASE_URL}/ressources`, priority: 0.7 },
    { url: `${BASE_URL}/a-propos`, priority: 0.5 },
    { url: `${BASE_URL}/faq`, priority: 0.5 },
    { url: `${BASE_URL}/contact`, priority: 0.5 },
  ].map((p) => ({ ...p, lastModified: new Date() }));

  const artisanPages = realArtisans.map((a) => ({
    url: `${BASE_URL}/artisans/${a.id}`,
    lastModified: new Date(),
    priority: 0.6,
  }));

  const ressourcePages = (ressources || []).map((r) => ({
    url: `${BASE_URL}/ressources/${r.id}`,
    lastModified: new Date(),
    priority: 0.6,
  }));

  return [...staticPages, ...artisanPages, ...ressourcePages];
}
