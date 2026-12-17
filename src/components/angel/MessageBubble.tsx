import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";

import { getProducts } from "@/lib/products";
import { cn } from "@/lib/utils";
import type { UiMessage } from "@/store/chat";

import { ProductCarousel } from "./ProductCarousel";

interface MessageBubbleProps {
  message: UiMessage;
  /** Solo el último mensaje del coach muestra las respuestas rápidas. */
  showChips: boolean;
  disabled: boolean;
  onChip: (text: string) => void;
  onRetry: (id: string) => void;
}

export function MessageBubble({ message, showChips, disabled, onChip, onRetry }: MessageBubbleProps) {
  const isUser = message.role === "user";
  const isError = message.status === "error";
  const products = getProducts(message.productIds);

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className={cn("flex flex-col gap-2.5", isUser ? "items-end" : "items-start")}
    >
      <div
        className={cn(
          "max-w-[85%] whitespace-pre-wrap break-words px-4 py-2.5 text-[15px] leading-relaxed",
          isUser
            ? "rounded-3xl rounded-br-lg bg-brand font-medium text-primary-foreground shadow-glow"
            : "rounded-3xl rounded-bl-lg border border-glass-border bg-secondary/80 text-foreground",
          isError && "border-destructive/60",
        )}
      >
        <span className="sr-only">{isUser ? "Tú: " : "Coach Angel: "}</span>
        {message.text}
        {message.status === "streaming" && (
          <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-primary" aria-hidden="true" />
        )}
      </div>

      {isError && (
        <button
          type="button"
          onClick={() => onRetry(message.id)}
          className="inline-flex items-center gap-1.5 rounded-full border border-destructive/60 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-destructive/15"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reintentar
        </button>
      )}

      {products.length > 0 && (
        <div className="w-full">
          <ProductCarousel products={products} />
        </div>
      )}

      {showChips && message.chips.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-2"
        >
          {message.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={disabled}
              onClick={() => onChip(chip)}
              className="rounded-full border border-primary/50 bg-primary/10 px-3.5 py-1.5 text-sm font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </motion.div>
      )}
    </motion.li>
  );
}

/** Tres puntos animados mientras el coach piensa. */
export function TypingIndicator() {
  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex items-start"
    >
      <div
        role="status"
        className="flex items-center gap-1.5 rounded-3xl rounded-bl-lg border border-glass-border bg-secondary/80 px-4 py-3.5"
      >
        <span className="sr-only">El coach está escribiendo…</span>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="as-dot h-2 w-2 rounded-full bg-primary"
            style={{ animationDelay: `${i * 0.16}s` }}
            aria-hidden="true"
          />
        ))}
      </div>
    </motion.li>
  );
}
