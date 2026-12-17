import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import { useShop } from "@/store/shop";

import { Wing } from "./SportArt";

interface Spark {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  warm: boolean;
}

const SECRET = "angel";

/** Easter egg: al escribir "angel" aparecen alas gigantes y confeti de luz. */
export function WingsEasterEgg() {
  const { wingsKey, triggerWings } = useShop();
  const [sparks, setSparks] = useState<Spark[] | null>(null);

  // Detecta la palabra secreta escrita en cualquier parte fuera de un campo de texto.
  useEffect(() => {
    let buffer = "";
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
        return;
      }
      if (event.key.length !== 1) return;
      buffer = (buffer + event.key.toLowerCase()).slice(-SECRET.length);
      if (buffer === SECRET) {
        buffer = "";
        triggerWings();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [triggerWings]);

  useEffect(() => {
    if (wingsKey === 0) return;
    // Las posiciones aleatorias se generan aquí (en el navegador), nunca durante el render.
    setSparks(
      Array.from({ length: 42 }, (_, id) => ({
        id,
        x: (Math.random() - 0.5) * 110,
        y: (Math.random() - 0.5) * 100,
        size: 4 + Math.random() * 10,
        delay: Math.random() * 0.5,
        warm: Math.random() > 0.55,
      })),
    );
    const timer = window.setTimeout(() => setSparks(null), 3400);
    return () => window.clearTimeout(timer);
  }, [wingsKey]);

  return (
    <AnimatePresence>
      {sparks && (
        <motion.div
          key={wingsKey}
          className="pointer-events-none fixed inset-0 z-[90] grid place-items-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="sr-only" role="status">
            ¡Desplegaste las alas de Angel Sport!
          </p>
          <div className="absolute inset-0 bg-background/40" aria-hidden="true" />
          <motion.div
            className="absolute h-[70vmin] w-[70vmin] rounded-full bg-primary/30 blur-3xl"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.3, 1] }}
            transition={{ duration: 1 }}
            aria-hidden="true"
          />
          <div className="relative flex items-center justify-center" aria-hidden="true">
            <motion.div
              className="h-[38vmin] w-[46vmin] text-halo drop-shadow-[0_0_30px_var(--halo)]"
              style={{ originX: 1, originY: 0.8 }}
              initial={{ rotate: 70, scale: 0.2, opacity: 0 }}
              animate={{ rotate: [70, -12, 6, 0], scale: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
            >
              <Wing className="h-full w-full" />
            </motion.div>
            <motion.div
              className="relative z-10 -mx-[4vmin] grid place-items-center"
              initial={{ scale: 0, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
            >
              <span className="mb-2 block h-[3vmin] w-[18vmin] rounded-[50%] border-[0.8vmin] border-ember shadow-glow-ember" />
              <span className="display text-gradient px-2 text-[9vmin]">Angel</span>
            </motion.div>
            <motion.div
              className="h-[38vmin] w-[46vmin] text-halo drop-shadow-[0_0_30px_var(--halo)]"
              style={{ originX: 0, originY: 0.8 }}
              initial={{ rotate: -70, scale: 0.2, opacity: 0 }}
              animate={{ rotate: [-70, 12, -6, 0], scale: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease: "easeOut" }}
            >
              <Wing className="h-full w-full" flip />
            </motion.div>
          </div>
          {sparks.map((spark) => (
            <motion.span
              key={spark.id}
              aria-hidden="true"
              className={spark.warm ? "absolute rounded-full bg-ember shadow-glow-ember" : "absolute rounded-full bg-primary shadow-glow"}
              style={{ width: spark.size, height: spark.size }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
              animate={{
                x: `${spark.x}vw`,
                y: `${spark.y}vh`,
                opacity: [0, 1, 1, 0],
                scale: [0, 1.4, 1, 0.3],
              }}
              transition={{ duration: 2.4, delay: spark.delay, ease: "easeOut" }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
