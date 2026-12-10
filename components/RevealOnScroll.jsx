"use client";

import { useEffect, useRef, useState } from "react";

// Petite animation d'apparition au défilement (le site semblait trop
// statique passé le hero, cf. demande de Rose du 10/12/2026). Le contenu
// est toujours présent sans JS (pas de "display: none"), juste décalé et
// transparent avant d'entrer dans l'écran, pour rester accessible et ne
// jamais bloquer la lecture si l'animation ne se déclenche pas.
export default function RevealOnScroll({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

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
      className={`transition-all duration-700 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      } ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}
