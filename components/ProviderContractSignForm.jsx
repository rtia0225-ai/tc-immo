"use client";

import { useRef, useState } from "react";
import { signProviderContract } from "@/app/invite/[token]/contract/actions";

// Signature à main levée du contrat professionnel / plateforme, avant
// même la création du compte (pas de session utilisateur à ce stade) :
// la signature est transmise directement au serveur dans le FormData,
// qui s'occupe de l'enregistrer (cf. actions.js — pas de session pour
// faire un envoi direct au stockage comme pour le NDA ou le contrat
// tripartite).
export default function ProviderContractSignForm({ token, trade }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const hasDrawnRef = useRef(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  function getPos(e, canvas) {
    const rect = canvas.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;
    return {
      x: ((point.clientX - rect.left) / rect.width) * canvas.width,
      y: ((point.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startDraw(e) {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getPos(e, canvas);
    drawingRef.current = true;
    hasDrawnRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  }

  function draw(e) {
    if (!drawingRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const { x, y } = getPos(e, canvas);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function stopDraw() {
    drawingRef.current = false;
  }

  function clearCanvas() {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = false;
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!hasDrawnRef.current) {
      setError("Merci de tracer votre signature dans le cadre ci-dessus.");
      return;
    }

    const form = e.target;
    const fullName = form.fullName?.value?.trim();
    const email = form.email?.value?.trim();
    if (!fullName) {
      setError("Merci d'indiquer votre nom complet.");
      return;
    }
    if (!email) {
      setError("Merci d'indiquer votre e-mail, pour recevoir votre copie du contrat.");
      return;
    }
    if (!form.approved?.checked) {
      setError("Merci de confirmer avoir lu et accepté les termes du contrat.");
      return;
    }

    setSending(true);
    try {
      const canvas = canvasRef.current;
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("La signature n'a pas pu être capturée, réessaie.");

      const fd = new FormData();
      fd.set("token", token);
      fd.set("trade", trade);
      fd.set("fullName", fullName);
      fd.set("email", email);
      fd.set("approved", "on");
      fd.set("signature", blob, "signature.png");
      await signProviderContract(fd);
    } catch (err) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setSending(false);
      setError(err.message || "La signature n'a pas pu être enregistrée, merci de réessayer.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 rounded-lg bg-white shadow-card p-5">
      <label className="block text-sm font-medium">Nom complet</label>
      <input
        name="fullName"
        required
        placeholder="Votre nom et prénom"
        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm"
      />

      <label className="mt-3 block text-sm font-medium">E-mail</label>
      <input
        name="email"
        type="email"
        required
        placeholder="votre@email.com"
        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm"
      />
      <p className="mt-0.5 text-xs text-gray-400">Vous y recevrez votre copie du contrat signé.</p>

      <label className="mt-4 block text-sm font-medium">Votre signature</label>
      <p className="mt-0.5 text-xs text-gray-400">Tracez votre signature dans le cadre ci-dessous (souris ou doigt).</p>
      <canvas
        ref={canvasRef}
        width={600}
        height={180}
        className="mt-2 h-40 w-full touch-none rounded-lg border border-gray-300 bg-gray-50"
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={stopDraw}
        onMouseLeave={stopDraw}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={stopDraw}
      />
      <button
        type="button"
        onClick={clearCanvas}
        className="mt-2 text-xs text-gray-500 underline hover:text-ink"
      >
        Effacer et recommencer
      </button>

      <label className="mt-4 flex items-start gap-2 text-sm text-gray-600">
        <input type="checkbox" name="approved" required className="mt-1" />
        « Lu et approuvé » — je confirme avoir lu ce contrat et j&apos;en accepte les termes.
      </label>

      <p className="mt-2 text-xs text-gray-400">La date sera apposée automatiquement au moment de la signature.</p>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="mt-4 rounded-lg bg-brand px-6 py-3 font-heading font-bold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {sending ? "Signature en cours…" : "Signer le contrat"}
      </button>
    </form>
  );
}
