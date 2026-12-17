import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { getProduct } from "@/lib/products";
import { useChat } from "@/store/chat";

import { SportArt } from "./SportArt";

/** Compras de ejemplo: sustitúyelas por compras reales cuando la tienda esté conectada. */
const PURCHASES = [
  { name: "Carlos", city: "Medellín", productId: "seraph-run-x", ago: "hace 2 minutos" },
  { name: "Valentina", city: "Bogotá", productId: "pack-campeon", ago: "hace 5 minutos" },
  { name: "Andrés", city: "Cali", productId: "halo-trainer", ago: "hace 8 minutos" },
  { name: "Laura", city: "Barranquilla", productId: "aero-wing-tee", ago: "hace 11 minutos" },
  { name: "Mateo", city: "Bucaramanga", productId: "pulse-band", ago: "hace 14 minutos" },
];

const FIRST_DELAY_MS = 9000;
const VISIBLE_MS = 6500;
const GAP_MS = 16000;

/** Notificaciones tipo "Carlos de Medellín acaba de comprar…". El visitante puede detenerlas. */
export function SocialProof() {
  const reduced = usePrefersReducedMotion();
  const { open: chatOpen } = useChat();
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    // No arranca si el visitante prefiere menos movimiento o ya las detuvo.
    if (reduced || stopped) return;
    let timer: number;
    const show = () => {
      setVisible(true);
      timer = window.setTimeout(hide, VISIBLE_MS);
    };
    const hide = () => {
      setVisible(false);
      timer = window.setTimeout(() => {
        setIndex((i) => (i + 1) % PURCHASES.length);
        show();
      }, GAP_MS);
    };
    timer = window.setTimeout(show, FIRST_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [reduced, stopped]);

  const purchase = PURCHASES[index];
  const product = purchase ? getProduct(purchase.productId) : undefined;

  return (
    <AnimatePresence>
      {visible && !stopped && !chatOpen && purchase && product && (
        <motion.div
          role="status"
          initial={{ opacity: 0, x: -40, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -40, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 300, damping: 26 }}
          className="glass fixed bottom-5 left-4 z-30 grid max-w-[min(20rem,calc(100vw-7.5rem))] grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl p-2.5 pr-2 shadow-float"
        >
          <span className="h-11 w-11 rounded-xl bg-secondary p-1.5">
            <SportArt kind={product.art} hueShift={product.hueShift} />
          </span>
          <p className="min-w-0 text-xs leading-snug text-muted-foreground">
            <span className="font-bold text-foreground">
              {purchase.name} de {purchase.city}
            </span>{" "}
            acaba de comprar <span className="font-semibold text-primary">{product.name}</span>
            <span className="block">{purchase.ago}</span>
          </p>
          <button
            type="button"
            aria-label="No mostrar más avisos de compras"
            onClick={() => setStopped(true)}
            className="grid h-8 w-8 place-items-center self-start rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
