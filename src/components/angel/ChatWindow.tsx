import { AnimatePresence, motion } from "framer-motion";
import { Mic, Paperclip, SendHorizontal, Truck, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { shippingProgress, subtotal } from "@/lib/cart";
import { formatPrice } from "@/lib/products";
import { cn } from "@/lib/utils";
import { useChat, type BotState } from "@/store/chat";
import { useShop } from "@/store/shop";

import { BotAvatar } from "./BotAvatar";
import { MessageBubble, TypingIndicator } from "./MessageBubble";

const STATUS_TEXT: Record<BotState, string> = {
  idle: "En línea · responde al instante",
  listening: "Te escucho…",
  thinking: "Pensando la mejor jugada…",
  speaking: "Escribiendo…",
};

/** Ventana del chat: vidrio esmerilado que se abre con una animación tipo portal. */
export function ChatWindow() {
  const { open, closeChat, messages, botState, busy, send, retry, setUserTyping } = useChat();
  const { lines, soundOn, toggleSound } = useShop();
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const amount = subtotal(lines);
  const progress = shippingProgress(amount);
  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  // Lleva el foco al campo de texto al abrir y permite cerrar con Escape.
  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 350);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeChat]);

  // Mantiene visible el último mensaje.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, botState, open]);

  useEffect(() => {
    if (!hint) return;
    const timer = window.setTimeout(() => setHint(null), 2600);
    return () => window.clearTimeout(timer);
  }, [hint]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.trim() || botState === "thinking") return;
    send(draft);
    setDraft("");
    setUserTyping(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Chat con tu coach de moda deportiva"
          initial={{ opacity: 0, scale: 0.6, clipPath: "circle(8% at 92% 94%)" }}
          animate={{ opacity: 1, scale: 1, clipPath: "circle(150% at 92% 94%)" }}
          exit={{ opacity: 0, scale: 0.7, clipPath: "circle(6% at 92% 94%)" }}
          transition={{ type: "spring", stiffness: 210, damping: 24 }}
          style={{ transformOrigin: "92% 94%" }}
          className="fixed inset-0 z-50 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(720px,calc(100dvh-2.5rem))] sm:w-[430px]"
        >
          {/* Borde con degradado y glow */}
          <div className="h-full bg-brand p-px shadow-glow sm:rounded-[2rem]">
            <div className="flex h-full flex-col overflow-hidden bg-background/85 backdrop-blur-2xl sm:rounded-[calc(2rem-1px)]">
              <header className="relative flex items-center gap-3 border-b border-glass-border px-4 py-3">
                <div className="absolute inset-0 bg-stage opacity-60" aria-hidden="true" />
                <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-secondary ring-2 ring-primary/60">
                  <BotAvatar state={botState} className="h-11 w-11" />
                </div>
                <div className="relative min-w-0 flex-1">
                  <h2 className="display truncate text-xl text-foreground">Coach Angel</h2>
                  <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground" aria-live="polite">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-primary shadow-glow" aria-hidden="true" />
                    {STATUS_TEXT[botState]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={soundOn}
                  aria-label={soundOn ? "Desactivar sonidos" : "Activar sonidos"}
                  className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Cerrar chat"
                  className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </header>

              {/* Avance hacia el envío gratis */}
              {amount > 0 && (
                <div className="border-b border-glass-border px-4 py-2">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Truck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    {progress.unlocked
                      ? "¡Envío gratis desbloqueado! 🎉"
                      : `Te faltan ${formatPrice(progress.remaining)} para el envío gratis`}
                  </p>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary"
                    role="progressbar"
                    aria-label="Avance hacia el envío gratis"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress.percent}
                  >
                    <motion.div
                      className="h-full rounded-full bg-brand"
                      initial={false}
                      animate={{ width: `${progress.percent}%` }}
                      transition={{ type: "spring", stiffness: 120, damping: 20 }}
                    />
                  </div>
                </div>
              )}

              <div className="thin-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-4 py-4">
                <ul className="flex flex-col gap-4" role="log" aria-live="polite" aria-label="Conversación">
                  {messages.map((message) => (
                    <MessageBubble
                      key={message.id}
                      message={message}
                      showChips={message.id === lastAssistantId && message.status === "done" && !busy}
                      disabled={busy}
                      onChip={send}
                      onRetry={retry}
                    />
                  ))}
                  <AnimatePresence>{botState === "thinking" && <TypingIndicator />}</AnimatePresence>
                </ul>
                <div ref={endRef} className="h-1" />
              </div>

              <form onSubmit={submit} className="border-t border-glass-border p-3">
                <AnimatePresence>
                  {hint && (
                    <motion.p
                      role="status"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mb-2 px-2 text-xs text-muted-foreground"
                    >
                      {hint}
                    </motion.p>
                  )}
                </AnimatePresence>
                <div className="flex items-center gap-1.5 rounded-full border border-glass-border bg-secondary/70 p-1.5 transition-shadow focus-within:shadow-glow">
                  <button
                    type="button"
                    aria-label="Adjuntar una foto"
                    onClick={() => setHint("📎 Muy pronto podrás enviarme fotos de tu outfit.")}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <Paperclip className="h-5 w-5" />
                  </button>
                  <label htmlFor="chat-input" className="sr-only">
                    Escribe tu mensaje
                  </label>
                  <input
                    id="chat-input"
                    ref={inputRef}
                    value={draft}
                    maxLength={500}
                    autoComplete="off"
                    placeholder="Escribe aquí, campeón…"
                    onChange={(event) => {
                      setDraft(event.target.value);
                      setUserTyping(event.target.value.length > 0);
                    }}
                    onBlur={() => setUserTyping(false)}
                    className="min-w-0 flex-1 bg-transparent px-1 text-[15px] text-foreground outline-hidden placeholder:text-muted-foreground"
                  />
                  <button
                    type="button"
                    aria-label="Dictar por voz"
                    onClick={() => setHint("🎙️ El dictado por voz estará disponible muy pronto.")}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <Mic className="h-5 w-5" />
                  </button>
                  <motion.button
                    type="submit"
                    aria-label="Enviar mensaje"
                    disabled={!draft.trim() || botState === "thinking"}
                    whileTap={{ scale: 0.85, rotate: -18 }}
                    animate={draft.trim() ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className={cn(
                      "grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors",
                      draft.trim()
                        ? "bg-brand text-primary-foreground shadow-glow"
                        : "bg-accent text-muted-foreground",
                    )}
                  >
                    <SendHorizontal className="h-5 w-5" />
                  </motion.button>
                </div>
              </form>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
