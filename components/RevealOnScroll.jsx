"use client";

import { useEffect, useRef, useState } from "react";

// Animation d'apparition au défilement. Le contenu reste toujours présent
// sans JS (pas de "display: none"), juste décalé/transparent avant
// d'entrer dans l'écran, pour rester accessible et ne jamais bloquer la
// lecture si l'animation ne se déclenche pas.
//
// variant :
// - "fade"  (défaut) : montée + fondu, pour le texte.
// - "pop"   : léger grossissement avec un petit dépassement avant de se
//             stabiliser, pour les éléments ronds/icônes/cartes.
// - "clip"  : rideau révélé de gauche à droite, pour les images.
// (cf. demande de Rose du 11/12/2026 : des animations moins "ordinaires"
// qu'un simple fondu, sans exagérer non plus.)
const VARIANT_STYLES = {
  fade: {
    hidden: "translate-y-7 scale-[0.98] opacity-0",
    visible: "translate-y-0 scale-100 opacity-100",
    duration: "duration-700",
    ease: "ease-[cubic-bezier(0.16,1,0.3,1)]",
  },
  pop: {
    hidden: "scale-[0.85] opacity-0",
    visible: "scale-100 opacity-100",
    duration: "duration-500",
    ease: "ease-[cubic-bezier(0.34,1.56,0.64,1)]",
  },
  clip: {
    hidden: "opacity-0 [clip-path:inset(0_100%_0_0)]",
    visible: "opacity-100 [clip-path:inset(0_0%_0_0)]",
    duration: "duration-700",
    ease: "ease-[cubic-bezier(0.65,0,0.35,1)]",
  },
};

export default function RevealOnScroll({ children, delay = 0, variant = "fade", className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.fade;

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all ${styles.duration} ${styles.ease} ${
        visible ? styles.visible : styles.hidden
      } ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}
