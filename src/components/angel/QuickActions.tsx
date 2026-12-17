import { AnimatePresence, motion } from "framer-motion";

export interface QuickAction {
  emoji: string;
  label: string;
  prompt: string;
}

export const QUICK_ACTIONS: QuickAction[] = [
  { emoji: "🛍️", label: "Ofertas", prompt: "Quiero ver las ofertas de hoy" },
  { emoji: "👟", label: "Calzado", prompt: "Muéstrame el calzado" },
  { emoji: "👕", label: "Ropa", prompt: "Muéstrame la ropa" },
  { emoji: "🎯", label: "Recomiéndame un outfit", prompt: "Recomiéndame un outfit" },
  { emoji: "🚚", label: "Seguimiento de pedido", prompt: "Quiero hacer seguimiento de mi pedido" },
];

interface QuickActionsProps {
  open: boolean;
  onPick: (action: QuickAction) => void;
}

/** Acciones rápidas que se despliegan en abanico sobre el botón del chat. */
export function QuickActions({ open, onPick }: QuickActionsProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.ul
          id="quick-actions"
          aria-label="Acciones rápidas"
          className="absolute bottom-full right-0 mb-3 flex flex-col items-end gap-2.5"
          initial="closed"
          animate="open"
          exit="closed"
          variants={{
            open: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
            closed: { transition: { staggerChildren: 0.03 } },
          }}
        >
          {QUICK_ACTIONS.map((action, index) => {
            // Curva del abanico: los del centro se abren más hacia la izquierda.
            const arc = Math.sin(((QUICK_ACTIONS.length - 1 - index) / (QUICK_ACTIONS.length - 1)) * Math.PI * 0.5) * 34;
            return (
              <motion.li
                key={action.label}
                variants={{
                  open: { opacity: 1, x: -arc, y: 0, scale: 1, rotate: 0 },
                  closed: { opacity: 0, x: 30, y: 40, scale: 0.4, rotate: 12 },
                }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
              >
                <button
                  type="button"
                  onClick={() => onPick(action)}
                  className="glass flex items-center gap-2 whitespace-nowrap rounded-full py-2 pl-2 pr-4 text-sm font-semibold text-foreground shadow-float transition-all hover:-translate-x-1 hover:border-primary hover:shadow-glow active:scale-95"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-base" aria-hidden="true">
                    {action.emoji}
                  </span>
                  {action.label}
                </button>
              </motion.li>
            );
          })}
        </motion.ul>
      )}
    </AnimatePresence>
  );
}
