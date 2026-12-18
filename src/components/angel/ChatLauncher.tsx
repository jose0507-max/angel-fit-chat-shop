import { AnimatePresence, motion } from "framer-motion";
import { Zap } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { useChat } from "@/store/chat";

import { BotAvatar } from "./BotAvatar";
import { Magnetic } from "./Magnetic";
import { QuickActions } from "./QuickActions";
import { Wing } from "./SportArt";

/** Botón flotante del chat: pulso, halo luminoso, alas que aletean y acciones rápidas. */
export function ChatLauncher() {
  const { open, openChat, unread } = useChat();
  // El abanico se abre al pasar el cursor o al fijarlo con un clic / toque / teclado.
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const fanOpen = hovered || pinned;

  return (
    <AnimatePresence>
      {!open && (
        <motion.div
          className="fixed bottom-5 right-5 z-40"
          initial={{ opacity: 0, scale: 0.4, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.4 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setHovered(false);
          }}
        >
          <QuickActions
            open={fanOpen}
            onPick={(action) => {
              setHovered(false);
              setPinned(false);
              openChat(action.prompt);
            }}
          />

          <div className="relative flex items-end gap-2">
            <button
              type="button"
              aria-expanded={fanOpen}
              aria-controls="quick-actions"
              aria-label={pinned ? "Ocultar acciones rápidas" : "Mostrar acciones rápidas"}
              onClick={() => setPinned((value) => !value)}
              className={cn(
                "glass grid h-11 w-11 place-items-center rounded-full text-primary shadow-float transition-transform hover:scale-110 active:scale-90",
                fanOpen && "rotate-12 border-primary",
              )}
            >
              <Zap className="h-5 w-5" fill="currentColor" />
            </button>

            <Magnetic strength={0.35}>
              <button
                type="button"
                id="chat-launcher"
                onClick={() => openChat()}
                aria-label="Abrir el chat con tu coach de moda deportiva"
                className="group/fab relative grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full bg-brand shadow-glow transition-transform hover:scale-105 active:scale-90"
              >
                {/* Halo luminoso con pulso */}
                <span className="animate-halo absolute inset-0 rounded-full bg-primary/50" aria-hidden="true" />
                <span
                  className="animate-halo absolute inset-0 rounded-full bg-ember/40 [animation-delay:1.1s]"
                  aria-hidden="true"
                />
                {/* Alas diminutas que aletean al pasar el cursor */}
                <Wing
                  className="absolute -left-6 top-3 h-9 w-11 origin-right text-halo drop-shadow-[0_0_8px_var(--halo)] group-hover/fab:animate-flap group-focus-visible/fab:animate-flap"
                />
                <span className="absolute -right-6 top-3 block h-9 w-11 -scale-x-100">
                  <Wing className="h-9 w-11 origin-right text-halo drop-shadow-[0_0_8px_var(--halo)] group-hover/fab:animate-flap group-focus-visible/fab:animate-flap" />
                </span>
                <span className="relative grid h-[3.75rem] w-[3.75rem] place-items-center rounded-full bg-background/90">
                  <BotAvatar className="h-12 w-12" />
                </span>
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-ember-gradient px-1 text-xs font-bold text-ember-foreground">
                    {unread}
                    <span className="sr-only"> mensajes sin leer</span>
                  </span>
                )}
              </button>
            </Magnetic>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
