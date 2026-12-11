/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Couleurs du logo — échantillonnées directement depuis le fichier
        // (rouge bordeaux profond, pas un rouge vif générique)
        brand: {
          DEFAULT: "#9F0F2E",
          dark: "#7A0B23",
          light: "#F5DEE2",
        },
        forest: {
          DEFAULT: "#0C5A35",
          dark: "#07401F",
          light: "#dcf5e6",
        },
        // Palette complémentaire, vibrante — pour donner du relief
        azure: {
          DEFAULT: "#155dfc",
          dark: "#0d3fb0",
          light: "#dbe9ff",
        },
        gold: {
          DEFAULT: "#f5a623",
          light: "#fef0d9",
        },
        ink: "#161a1e",
        // Gris retravaillés pour rester lisibles (le gris-400 de Tailwind
        // est trop pâle sur fond blanc pour du texte) — n'affecte que le
        // texte, pas les bordures/fonds clairs (gray-100/200 inchangés).
        gray: {
          50: "#f9fafb",
          100: "#f3f4f6",
          200: "#e5e7eb",
          300: "#d1d5db",
          400: "#6b7280",
          500: "#52525b",
          600: "#3f3f46",
          700: "#27272a",
          800: "#18181b",
          900: "#09090b",
        },
      },
      fontFamily: {
        heading: ["'Lora'", "serif"],
        sans: ["'Inter'", "sans-serif"],
      },
      // Angles resserrés partout (esprit document/plan, pas appli bulle) :
      // rounded-lg/xl/2xl deviennent tous discrets plutôt que très ronds.
      borderRadius: {
        lg: "0.25rem",
        xl: "0.375rem",
        "2xl": "0.5rem",
        full: "9999px",
      },
      // Les ombres douces uniformes sont l'un des tics les plus
      // reconnaissables d'un design généré — on les réduit à presque
      // rien, au profit des bordures (traits fins) comme relief principal.
      boxShadow: {
        card: "0 1px 2px rgba(22,26,30,0.05)",
        "card-hover": "0 1px 2px rgba(22,26,30,0.05)",
        glow: "0 8px 30px rgba(242,34,34,0.25)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        // Zoom très lent et continu sur la photo du hero (effet
        // "Ken Burns"), pour que la page ne soit jamais complètement
        // figée, même avant tout défilement (demande de Rose du
        // 11/12/2026 : des animations moins "ordinaires").
        kenburns: {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.08)" },
        },
        // Entrée du contenu du hero au chargement : légèrement plus
        // ample que fadeUp et avec une courbe "expo-out", pour un rendu
        // plus posé/travaillé qu'un simple fondu.
        heroIn: {
          "0%": { opacity: "0", transform: "translateY(22px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // Révélation "rideau" gauche→droite pour les images (étapes,
        // cartes), plus distinctive qu'un simple fondu.
        clipReveal: {
          "0%": { clipPath: "inset(0 100% 0 0)" },
          "100%": { clipPath: "inset(0 0% 0 0)" },
        },
        // Légère entrée en "pop" (survient avec un tout petit dépassement
        // avant de se stabiliser) pour les éléments ronds/icônes.
        popIn: {
          "0%": { opacity: "0", transform: "scale(0.82)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        // Flèche qui respire doucement vers la droite, pour suggérer
        // l'action sans animation clignotante ni trop voyante.
        nudgeX: {
          "0%, 100%": { transform: "translateX(0)" },
          "50%": { transform: "translateX(4px)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.5s ease-out both",
        gradientShift: "gradientShift 8s ease infinite",
        kenburns: "kenburns 20s cubic-bezier(0.4,0,0.2,1) infinite alternate",
        heroIn: "heroIn 0.9s cubic-bezier(0.16,1,0.3,1) both",
        clipReveal: "clipReveal 0.9s cubic-bezier(0.65,0,0.35,1) both",
        popIn: "popIn 0.6s cubic-bezier(0.34,1.56,0.64,1) both",
        nudgeX: "nudgeX 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
