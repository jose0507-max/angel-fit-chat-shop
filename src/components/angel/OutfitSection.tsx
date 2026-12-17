import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useRef, type CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { discountPercent, formatPrice, getProduct } from "@/lib/products";
import { useChat } from "@/store/chat";
import { useShop } from "@/store/shop";

import { Magnetic } from "./Magnetic";
import { SportArt } from "./SportArt";

const WORDS = ["Rinde", "Luce", "Vuela", "Rinde", "Luce", "Vuela", "Rinde", "Luce", "Vuela", "Rinde", "Luce", "Vuela"];

/** "Completa tu outfit": el Pack Campeón con parallax al hacer scroll. */
export function OutfitSection() {
  const pack = getProduct("pack-campeon");
  const { showDetail } = useShop();
  const { openChat } = useChat();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const up = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const down = useTransform(scrollYProgress, [0, 1], [-50, 50]);
  const marqueeX = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);

  if (!pack) return null;

  return (
    <section ref={ref} aria-labelledby="outfit-title" className="relative overflow-hidden py-16">
      {/* Franja de palabras que se desliza con el scroll */}
      <motion.div
        className="display flex select-none gap-8 whitespace-nowrap text-[18vw] text-foreground/[0.06] sm:text-[11vw]"
        style={{ x: marqueeX }}
        aria-hidden="true"
      >
        {WORDS.map((word, index) => (
          <span key={index}>{word} ·</span>
        ))}
      </motion.div>

      <div className="relative mx-auto -mt-[6vw] max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-brand p-px shadow-glow">
          <div className="relative grid items-center gap-8 overflow-hidden rounded-[calc(2.5rem-1px)] bg-background/90 p-7 backdrop-blur-xl sm:p-12 lg:grid-cols-2">
            <div className="absolute inset-0 bg-stage opacity-70" aria-hidden="true" />

            <div className="relative">
              <p className="inline-flex rounded-full bg-ember-gradient px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ember-foreground">
                -{discountPercent(pack)}% · Más vendido
              </p>
              <h2 id="outfit-title" className="display mt-4 text-5xl text-foreground sm:text-7xl">
                Completa tu <span className="text-gradient pr-2">outfit</span>
              </h2>
              <p className="mt-4 max-w-md text-muted-foreground sm:text-lg">
                {pack.name}: camiseta Aero Wing, short Sprint Flow y gorra Halo en un solo paso, por menos de lo que cuestan por separado.
              </p>
              <p className="mt-5 flex items-baseline gap-3">
                <span className="text-4xl font-extrabold text-foreground">{formatPrice(pack.price)}</span>
                {pack.compareAt ? (
                  <span className="text-lg text-muted-foreground line-through">
                    <span className="sr-only">Antes </span>
                    {formatPrice(pack.compareAt)}
                  </span>
                ) : null}
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Magnetic>
                  <Button variant="neon" className="h-14 w-full px-8 text-base sm:w-auto" onClick={() => showDetail(pack)}>
                    Quiero el pack
                  </Button>
                </Magnetic>
                <Button
                  variant="glass"
                  className="h-14 px-6 text-base"
                  onClick={() => openChat("Recomiéndame un outfit")}
                >
                  <Sparkles /> Que el coach me lo arme
                </Button>
              </div>
            </div>

            <div className="relative mx-auto h-64 w-full max-w-md sm:h-80" aria-hidden="true">
              <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/30 blur-3xl" />
              <motion.div className="absolute left-[4%] top-[6%] h-44 w-44 sm:h-56 sm:w-56" style={{ y: up }}>
                <div className="animate-float h-full w-full" style={{ "--tilt": "-8deg", "--dur": "7s" } as CSSProperties}>
                  <SportArt kind="shirt" className="drop-shadow-[0_24px_24px_oklch(0_0_0/0.5)]" />
                </div>
              </motion.div>
              <motion.div className="absolute bottom-[2%] right-[6%] h-36 w-36 sm:h-44 sm:w-44" style={{ y: down }}>
                <div className="animate-float h-full w-full" style={{ "--tilt": "10deg", "--dur": "9s", "--delay": "-3s" } as CSSProperties}>
                  <SportArt kind="shorts" className="drop-shadow-[0_24px_24px_oklch(0_0_0/0.5)]" />
                </div>
              </motion.div>
              <motion.div className="absolute right-[10%] top-0 h-24 w-24 sm:h-32 sm:w-32" style={{ y: up }}>
                <div className="animate-float h-full w-full" style={{ "--tilt": "14deg", "--dur": "6s", "--delay": "-1s" } as CSSProperties}>
                  <SportArt kind="cap" className="drop-shadow-[0_24px_24px_oklch(0_0_0/0.5)]" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
