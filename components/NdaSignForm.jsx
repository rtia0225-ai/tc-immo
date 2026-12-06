"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { signNda } from "@/app/projects/actions";

// Pavé de signature manuscrite (souris + doigt), en plus du nom complet
// tapé — cf. demande de Rose du 2026-12-06 : "est-ce qu'il n'y a pas la
// possibilité qu'il puisse signer, en plus de mettre son nom". Le dessin
// part directement du navigateur vers le stockage (même principe que les
// autres envois directs du site), le serveur ne reçoit que son chemin.
export default function NdaSignForm({ userId, defaultFullName, defaultEmail, returnTo }) {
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
    if (!form.approved?.checked) {
      setError("Merci de confirmer avoir lu et approuvé l'accord.");
      return;
    }

    setSending(true);
    try {
      const canvas = canvasRef.current;
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("La signature n'a pas pu être capturée, réessaie.");

      const supabase = createClient();
      const path = `${userId}/signature-${Date.now()}.png`;
      const { error: uploadError } = await supabase.storage
        .from("nda-signatures")
        .upload(path, blob, { contentType: "image/png" });
      if (uploadError) throw new Error(uploadError.message);

      const fd = new FormData();
      fd.set("fullName", fullName);
      fd.set("signatureUrl", path);
      if (email) fd.set("email", email);
      fd.set("returnTo", returnTo);
      await signNda(fd);
    } catch (err) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setSending(false);
      setError(err.message || "La signature n'a pas pu être enregistrée, merci de réessayer.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 rounded-lg bg-white shadow-card p-5">
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <p>
          <span className="font-medium">Pour TCHolding-Immo :</span> Tia Carelle, Gérante
        </p>
        <p className="font-medium">Le Participant :</p>
      </div>

      <label className="mt-3 block text-sm font-medium">Nom complet</label>
      <input
        name="fullName"
        required
        defaultValue={defaultFullName || ""}
        placeholder="Votre nom et prénom"
        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm"
      />

      <label className="mt-3 block text-sm font-medium">E-mail (facultatif)</label>
      <p className="mt-0.5 text-xs text-gray-400">Pour recevoir une copie de cet accord signé.</p>
      <input
        name="email"
        type="email"
        defaultValue={defaultEmail || ""}
        placeholder="votre@email.com"
        className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-sm"
      />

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
        « Lu et approuvé » — je confirme avoir lu cet accord et j'en accepte les termes.
      </label>

      <p className="mt-2 text-xs text-gray-400">La date sera apposée automatiquement au moment de la signature.</p>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={sending}
        className="mt-4 rounded-lg bg-brand px-6 py-3 font-heading font-bold text-white hover:bg-brand-dark disabled:opacity-60"
      >
        {sending ? "Signature en cours…" : "Signer l'accord"}
      </button>
    </form>
  );
}
