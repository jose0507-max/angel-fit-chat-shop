import { motion } from "framer-motion";
import { useId } from "react";

import type { BotState } from "@/store/chat";
import { cn } from "@/lib/utils";

interface BotAvatarProps {
  state?: BotState;
  className?: string;
}

/**
 * Mascota del chat: un ángel deportivo que parpadea y cambia de gesto
 * según el estado (en espera, escuchando, pensando, hablando).
 */
export function BotAvatar({ state = "idle", className }: BotAvatarProps) {
  const id = useId().replace(/:/g, "");
  const eyeY = state === "thinking" ? -2.5 : 0;
  const eyeScale = state === "listening" ? 1.25 : 1;

  return (
    <svg viewBox="0 0 64 64" className={cn("h-10 w-10", className)} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-head`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--volt)" />
          <stop offset="1" stopColor="oklch(0.82 0.14 205)" />
        </linearGradient>
      </defs>
      {/* Alas */}
      <motion.path
        d="M16 34C8 30 3 34 2 44c6 0 10-1 14-4z"
        fill="var(--halo)"
        style={{ originX: 1, originY: 0.5 }}
        animate={state === "speaking" ? { rotate: [0, -14, 0] } : { rotate: 0 }}
        transition={{ duration: 0.5, repeat: state === "speaking" ? Infinity : 0 }}
      />
      <motion.path
        d="M48 34c8-4 13 0 14 10-6 0-10-1-14-4z"
        fill="var(--halo)"
        style={{ originX: 0, originY: 0.5 }}
        animate={state === "speaking" ? { rotate: [0, 14, 0] } : { rotate: 0 }}
        transition={{ duration: 0.5, repeat: state === "speaking" ? Infinity : 0 }}
      />
      {/* Halo */}
      <motion.ellipse
        cx="32"
        cy="9"
        rx="12"
        ry="3.5"
        fill="none"
        stroke="var(--ember)"
        strokeWidth="2.5"
        animate={
          state === "thinking"
            ? { cy: [9, 6, 9], opacity: [1, 0.5, 1] }
            : state === "listening"
              ? { strokeWidth: [2.5, 4, 2.5] }
              : { cy: 9, opacity: 1, strokeWidth: 2.5 }
        }
        transition={{ duration: 1, repeat: state === "idle" || state === "speaking" ? 0 : Infinity }}
      />
      {/* Cabeza */}
      <circle cx="32" cy="38" r="20" fill={`url(#${id}-head)`} />
      {/* Cinta deportiva */}
      <path d="M13 31c12-5 26-5 38 0l-1 5c-12-4-24-4-36 0z" fill="var(--ember)" />
      {/* Visor */}
      <rect x="18" y="35" width="28" height="17" rx="8.5" fill="oklch(0.2 0.07 268)" />
      {/* Ojos */}
      <motion.g animate={{ y: eyeY, scale: eyeScale }} style={{ originX: 0.5, originY: 0.5 }}>
        <rect className="animate-blink" x="23.5" y="39" width="5" height="7" rx="2.5" fill="var(--volt)" />
        <rect className="animate-blink" x="35.5" y="39" width="5" height="7" rx="2.5" fill="var(--volt)" />
      </motion.g>
      {/* Boca */}
      {state === "speaking" ? (
        <motion.ellipse
          cx="32"
          cy="49"
          rx="3"
          fill="var(--halo)"
          animate={{ ry: [0.6, 2.2, 0.8, 1.8, 0.6] }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
      ) : state === "thinking" ? (
        <rect x="29.5" y="48.2" width="5" height="1.6" rx="0.8" fill="var(--halo)" />
      ) : (
        <path d="M28.5 48c2 2 5 2 7 0" stroke="var(--halo)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}
