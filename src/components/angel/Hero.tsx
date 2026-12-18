import { ClientOnly } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, MessageCircle } from "lucide-react";
import { Suspense, lazy, useRef, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/products";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import { useChat } from "@/store/chat";

import { Magnetic } from "./Magnetic";
import { ParticleField } from "./ParticleField";

// La escena 3D se descarga aparte para no retrasar el primer pintado.
const FloatingScene = lazy(() => import("./FloatingScene"));

const LINE_ONE = ["Rinde", "como", "un", "campeón."];
const LINE_TWO = ["Luce", "como", "un", "ángel."];

const SPEED_LINES = [
  { top: "18%", width: "22rem", dur: "3.2s", delay: "0s" },
  { top: "31%", width: "14rem", dur: "2.4s", delay: "1.1s" },
  { top: "47%", width: "28rem", dur: "3.8s", delay: "0.5s" },
  { top: "63%", width: "16rem", dur: "2.8s", delay: "1.9s" },
  { top: "76%", width: "24rem", dur: "3.4s", delay: "0.9s" },
  { top: "88%", width: "12rem", dur: "2.2s", delay: "2.4s" },
];

function Word({ text, index, gradient }: { text: string; index: number; gradient?: boolean }) {
  return (
    <span className="-mt-[0.22em] inline-block overflow-hidden pb-[0.12em] pr-[0.28em] pt-[0.3em] align-bottom">
      <motion.span
        className={gradient ? "text-gradient -mt-[0.28em] inline-block pr-[0.08em] pt-[0.28em]" : "inline-block"}
        initial={{ y: "110%", rotate: 8, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.15 + index * 0.09, ease: [0.2, 0.9, 0.2, 1] }}
      >
        {text}
      </motion.span>
    </span>
  );
}

/** Hero a pantalla completa: fondo animado, titular con reveal y CTA al chat. */
export function Hero() {
  const { openChat } = useChat();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Parallax al hacer scroll.
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const backY = useTransform(scrollYProgress, [0, 1], [0, 90]);

  return (
    <section
      id="inicio"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden pb-28 pt-56 md:pb-24 md:pt-32"
    >
      {/* Fondo: gradiente en movimiento, cuadrícula, líneas de velocidad y partículas */}
      <motion.div className="absolute inset-0 -z-10" style={{ y: backY }} aria-hidden="true">
        <div className="absolute -inset-[20%] animate-drift bg-stage" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
          }}
        />
        {SPEED_LINES.map((line, index) => (
          <span
            key={index}
            className="as-speed-line absolute left-0 h-px bg-linear-to-r from-transparent via-primary to-transparent"
            style={{ top: line.top, width: line.width, "--dur": line.dur, "--delay": line.delay } as CSSProperties}
          />
        ))}
        <ParticleField className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-background" />
      </motion.div>

      <ClientOnly fallback={null}>
        <Suspense fallback={null}>
          <FloatingScene />
        </Suspense>
      </ClientOnly>

      <motion.div
        className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center px-5 text-center"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        <motion.p
          initial={{ opacity: 0, y: -16, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 16 }}
          className="glass animate-shimmer mb-6 inline-flex items-center gap-2 rounded-full bg-linear-to-r from-transparent via-primary/20 to-transparent px-4 py-2 text-xs font-bold text-foreground sm:text-sm"
        >
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="animate-halo absolute inset-0 rounded-full bg-ember" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-ember" />
          </span>
          🔥 Nueva colección · Envío gratis desde {formatPrice(FREE_SHIPPING_THRESHOLD)}
        </motion.p>

        <h1
          id="hero-title"
          className="display text-[clamp(2.9rem,7vw,7rem)] text-foreground"
        >
          <span className="block">
            {LINE_ONE.map((word, index) => (
              <Word key={word + index} text={word} index={index} />
            ))}
          </span>
          <span className="block">
            {LINE_TWO.map((word, index) => (
              <Word key={word + index} text={word} index={index + LINE_ONE.length} gradient />
            ))}
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-6 max-w-xl text-base text-muted-foreground sm:text-xl"
        >
          Ropa y calzado deportivo que vuela contigo. Cuéntale a tu coach qué entrenas y arma tu outfit en segundos.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 14, delay: 1.2 }}
          className="pointer-events-auto mt-9 flex flex-col items-center gap-4"
        >
          <Magnetic strength={0.25}>
            <Button variant="neon" size="xl" className="max-w-[92vw] whitespace-normal leading-tight" onClick={() => openChat()}>
              <MessageCircle className="shrink-0" />
              Habla con tu coach de moda deportiva
            </Button>
          </Magnetic>
          <a
            href="#coleccion"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
          >
            Ver la colección <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
          </a>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-4 text-xs text-muted-foreground"
        >
          ✨ Toca los objetos flotantes para descubrir productos
        </motion.p>
      </motion.div>
    </section>
  );
}
