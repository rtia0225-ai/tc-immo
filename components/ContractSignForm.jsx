"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { signContract } from "@/app/projects/actions";

// Pavé de signature manuscrite pour les contrats tripartites (client /
// professionnel / TCHolding-Immo), même principe que la signature du NDA
// (NdaSignForm) : on ne signe plus en cliquant simplement un bouton, il
// faut tracer sa signature à la souris ou au doigt — cf. demande de Rose
// du 2026-12-06 : "appliqué pour tous les contrats... qu'il ait la
// possibilité de signer à main levée". Le dessin part directement du
// navigateur vers le stockage, le serveur ne reçoit que son chemin.
export default function ContractSignForm({ userId, contractId, projectId, artisanId }) {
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
    if (!e.target.approved?.checked) {
      setError("Merci de confirmer avoir lu et accepté les termes du contrat.");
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
        .from("contract-signatures")
        .upload(path, blob, { contentType: "image/png" });
      if (uploadError) throw new Error(uploadError.message);

      const fd = new FormData();
      fd.set("contractId", contractId);
      fd.set("projectId", projectId);
      fd.set("artisanId", artisanId);
      fd.set("signatureUrl", path);
      await signContract(fd);
    } catch (err) {
      if (err?.digest?.startsWith("NEXT_REDIRECT")) throw err;
      setSending(false);
      setError(err.message || "La signature n'a pas pu être enregistrée, merci de réessayer.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 rounded-lg bg-white shadow-card p-5">
      <label className="block text-sm font-medium">Votre signature</label>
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
        Je confirme avoir lu et j&apos;accepte les termes de ce contrat.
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
