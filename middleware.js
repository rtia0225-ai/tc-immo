import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function middleware(request) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value;
        },
        set(name, value, options) {
          response.cookies.set({ name, value, ...options });
        },
        remove(name, options) {
          response.cookies.set({ name, value: "", ...options });
        },
      },
    }
  );

  // Rafraîchit la session si besoin (nécessaire pour les Server Components)
  await supabase.auth.getUser();

  // Offre "Côte d'Ivoire" (local) vs "diaspora" (étranger). Détectée
  // automatiquement par la localisation de la connexion (pas par le
  // numéro de téléphone, qui peut être ivoirien à l'étranger ou
  // l'inverse). Une fois connue, elle est mémorisée dans un cookie pour
  // ne pas redétecter à chaque page, et peut être forcée via
  // ?market=ci ou ?market=diaspora (utilisé par la prévisualisation
  // admin) — cf. demande de Rose du 2026-12-08.
  const url = new URL(request.url);
  const forcedMarket = url.searchParams.get("market");
  if (forcedMarket === "ci" || forcedMarket === "diaspora") {
    response.cookies.set("tc_market", forcedMarket, {
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
      sameSite: "lax",
    });
  } else if (!request.cookies.get("tc_market")) {
    const country = request.headers.get("x-vercel-ip-country");
    const detected = country === "CI" ? "ci" : "diaspora";
    response.cookies.set("tc_market", detected, {
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
