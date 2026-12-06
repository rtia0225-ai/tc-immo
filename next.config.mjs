/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      // Les photos envoyées par formulaire (profil, réalisations) peuvent
      // venir de banques d'images et peser plusieurs Mo avant compression
      // côté navigateur : la limite par défaut (1 Mo) les rejetait
      // silencieusement.
      bodySizeLimit: "10mb",
    },
    // Permet à lib/notifications.js de reporter l'envoi réel des push/SMS
    // après la réponse HTTP (via unstable_after), pour que l'utilisateur
    // n'attende jamais la notification d'un tiers avant d'être redirigé.
    after: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

export default nextConfig;
