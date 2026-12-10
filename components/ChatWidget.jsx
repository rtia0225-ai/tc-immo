"use client";

import { useState, useRef, useEffect, useCallback } from "react";

const WELCOME_MESSAGE = {
  role: "assistant",
  content: "Bonjour ! Je suis là pour répondre à vos questions sur TCHolding-Immo (recherche d'un professionnel, paiement sécurisé, suivi de chantier...). Comment puis-je vous aider ?",
};

const POSITION_STORAGE_KEY = "tcimmo_chat_widget_pos";
const BUTTON_SIZE = 44; // px (h-11 w-11)
const EDGE_MARGIN = 12;

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Position du bouton flottant, en pixels depuis le coin haut-gauche de
  // l'écran. Déplaçable à la souris/au doigt (demande de Rose du
  // 10/12/2026 : le bouton gênait sa vue sur certains écrans, elle veut
  // pouvoir le mettre où elle veut), et mémorisé par navigateur via
  // localStorage pour rester là où elle l'a laissé.
  const [pos, setPos] = useState(null);
  const dragRef = useRef({ dragging: false, moved: false, offsetX: 0, offsetY: 0 });

  useEffect(() => {
    let initial = null;
    try {
      const saved = window.localStorage.getItem(POSITION_STORAGE_KEY);
      if (saved) initial = JSON.parse(saved);
    } catch {
      // ignore
    }
    if (!initial || typeof initial.x !== "number" || typeof initial.y !== "number") {
      initial = {
        x: window.innerWidth - BUTTON_SIZE - EDGE_MARGIN - 8,
        y: window.innerHeight - BUTTON_SIZE - EDGE_MARGIN - 8,
      };
    }
    setPos(clampToViewport(initial));
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  function clampToViewport(p) {
    const maxX = window.innerWidth - BUTTON_SIZE - EDGE_MARGIN;
    const maxY = window.innerHeight - BUTTON_SIZE - EDGE_MARGIN;
    return {
      x: Math.min(Math.max(p.x, EDGE_MARGIN), Math.max(maxX, EDGE_MARGIN)),
      y: Math.min(Math.max(p.y, EDGE_MARGIN), Math.max(maxY, EDGE_MARGIN)),
    };
  }

  const handlePointerDown = (e) => {
    if (!pos) return;
    dragRef.current = {
      dragging: true,
      moved: false,
      offsetX: e.clientX - pos.x,
      offsetY: e.clientY - pos.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = useCallback((e) => {
    if (!dragRef.current.dragging) return;
    const next = clampToViewport({
      x: e.clientX - dragRef.current.offsetX,
      y: e.clientY - dragRef.current.offsetY,
    });
    dragRef.current.moved = true;
    setPos(next);
  }, []);

  const handlePointerUp = useCallback(() => {
    if (!dragRef.current.dragging) return;
    dragRef.current.dragging = false;
    setPos((current) => {
      if (current) {
        try {
          window.localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(current));
        } catch {
          // ignore
        }
      }
      return current;
    });
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const handleToggleClick = () => {
    // Un clic qui a bougé le bouton (glisser) ne doit pas l'ouvrir/fermer.
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    setOpen((v) => !v);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.filter((m) => m !== WELCOME_MESSAGE),
        }),
      });
      const data = await res.json();

      if (data.error) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.error }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Une erreur est survenue, réessaie dans un instant." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!pos) return null;

  // La fenêtre de discussion s'ouvre du côté de l'écran où il reste le
  // plus de place, pour ne jamais déborder si le bouton a été posé près
  // d'un bord.
  const openUpward = pos.y > window.innerHeight / 2;
  const openLeftward = pos.x > window.innerWidth / 2;

  return (
    <div
      className="fixed z-40"
      style={{ left: pos.x, top: pos.y, width: BUTTON_SIZE, height: BUTTON_SIZE }}
    >
      {open && (
        <div
          className={`absolute flex h-[28rem] w-80 max-w-[90vw] flex-col overflow-hidden rounded-lg bg-white shadow-xl ${
            openUpward ? "bottom-full mb-3" : "top-full mt-3"
          } ${openLeftward ? "right-0" : "left-0"}`}
        >
          <div className="flex items-center justify-between bg-forest px-4 py-3 text-white">
            <p className="font-heading text-sm font-bold">Assistant TCHolding-Immo</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer"
              className="text-white/80 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3">
            <div className="flex flex-col gap-2">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                    m.role === "user"
                      ? "ml-auto bg-brand text-white"
                      : "bg-gray-100 text-ink"
                  }`}
                >
                  {m.content}
                </div>
              ))}
              {loading && (
                <div className="max-w-[85%] rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-400">
                  ...
                </div>
              )}
            </div>
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-gray-100 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question..."
              className="flex-1 rounded-lg border border-gray-300 p-2 text-sm"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-50"
            >
              →
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onPointerDown={handlePointerDown}
        onClick={handleToggleClick}
        aria-label="Ouvrir le chat d'aide (glisser pour déplacer)"
        className="flex h-11 w-11 touch-none items-center justify-center rounded-full bg-brand text-white shadow-lg hover:bg-brand-dark"
      >
        {open ? (
          "✕"
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        )}
      </button>
    </div>
  );
}
