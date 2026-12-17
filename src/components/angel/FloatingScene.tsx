/**
 * Escena de objetos flotantes con profundidad 3D.
 * - Levitan y rotan a distintas velocidades (CSS, en la GPU).
 * - Siguen el mouse o el giroscopio con parallax según su profundidad.
 * - Se inclinan (tilt 3D) al pasar el cursor y al hacer clic estallan en destellos
 *   y abren una tarjeta con el producto y su precio.
 * Se carga de forma diferida (React.lazy) y muestra menos objetos en móvil.
 */
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { MessageCircle, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePrefersReducedMotion } from "@/hooks/use-reduced-motion";
import { getProduct, type ArtKind, type Product } from "@/lib/products";
import { cn } from "@/lib/utils";
import { useChat } from "@/store/chat";
import { useShop } from "@/store/shop";

import { PriceTag, ProductBadges } from "./ProductCard";
import { SportArt } from "./SportArt";

interface Placement {
  /** Posición del centro en % del hero. */
  x: number;
  y: number;
  /** Tamaño en píxeles. */
  size: number;
}

interface FloatingItem {
  id: string;
  art: ArtKind;
  label: string;
  productId: string;
  desktop: Placement;
  /** Sin posición móvil = no se muestra en móvil. */
  mobile?: Placement;
  /** 0 (lejos) a 1 (cerca): controla parallax, nitidez y capa. */
  depth: number;
  duration: number;
  delay: number;
  tilt: number;
}

const ITEMS: FloatingItem[] = [
  { id: "shoe", art: "shoe", label: "Tenis", productId: "seraph-run-x", desktop: { x: 13, y: 34, size: 190 }, mobile: { x: 17, y: 21, size: 96 }, depth: 1, duration: 7, delay: 0, tilt: -14 },
  { id: "shirt", art: "shirt", label: "Camiseta deportiva", productId: "aero-wing-tee", desktop: { x: 86, y: 31, size: 170 }, mobile: { x: 84, y: 20, size: 88 }, depth: 0.85, duration: 8.5, delay: -2, tilt: 10 },
  { id: "shorts", art: "shorts", label: "Short", productId: "sprint-flow-short", desktop: { x: 9, y: 70, size: 120 }, depth: 0.55, duration: 9, delay: -4, tilt: 8 },
  { id: "cap", art: "cap", label: "Gorra", productId: "halo-cap", desktop: { x: 91, y: 66, size: 120 }, mobile: { x: 15, y: 86, size: 68 }, depth: 0.6, duration: 7.5, delay: -1, tilt: -8 },
  { id: "bottle", art: "bottle", label: "Botella de agua", productId: "hydra-glow", desktop: { x: 24, y: 86, size: 96 }, depth: 0.4, duration: 10, delay: -3, tilt: 12 },
  { id: "dumbbell", art: "dumbbell", label: "Mancuerna", productId: "titan-grip", desktop: { x: 74, y: 87, size: 120 }, mobile: { x: 50, y: 91, size: 70 }, depth: 0.75, duration: 8, delay: -5, tilt: -18 },
  { id: "ball", art: "ball", label: "Balón", productId: "strike-pro", desktop: { x: 29, y: 19, size: 84 }, depth: 0.35, duration: 11, delay: -6, tilt: 20 },
  { id: "medal", art: "medal", label: "Medalla", productId: "pack-campeon", desktop: { x: 70, y: 17, size: 88 }, mobile: { x: 50, y: 15, size: 58 }, depth: 0.45, duration: 9.5, delay: -2.5, tilt: -6 },
  { id: "watch", art: "watch", label: "Banda fitness", productId: "pulse-band", desktop: { x: 4.5, y: 50, size: 78 }, depth: 0.3, duration: 12, delay: -7, tilt: 14 },
  { id: "bolt", art: "bolt", label: "Rayo de energía", productId: "volt-compress", desktop: { x: 96, y: 47, size: 70 }, depth: 0.3, duration: 6.5, delay: -1.5, tilt: 6 },
];

const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const distance = 70 + (i % 3) * 26;
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, warm: i % 2 === 0 };
});

interface FloatingObjectProps {
  item: FloatingItem;
  placement: Placement;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  selected: boolean;
  onSelect: (item: FloatingItem) => void;
}

function FloatingObject({ item, placement, mx, my, selected, onSelect }: FloatingObjectProps) {
  const [burst, setBurst] = useState(0);
  // Parallax: los objetos cercanos se desplazan más que los lejanos.
  const x = useTransform(mx, (v) => v * item.depth * 46);
  const y = useTransform(my, (v) => v * item.depth * 34);
  // Tilt 3D al pasar el cursor.
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 200, damping: 14 });
  const rotateY = useSpring(ry, { stiffness: 200, damping: 14 });

  const onMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    ry.set(((event.clientX - rect.left) / rect.width - 0.5) * 50);
    rx.set(-((event.clientY - rect.top) / rect.height - 0.5) * 50);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const floatVars = {
    "--dur": `${item.duration}s`,
    "--delay": `${item.delay}s`,
    "--tilt": `${item.tilt}deg`,
  } as CSSProperties;

  return (
    <motion.div
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${placement.x}%`,
        top: `${placement.y}%`,
        width: placement.size,
        height: placement.size,
        x,
        y,
        zIndex: Math.round(item.depth * 10),
      }}
      initial={{ opacity: 0, scale: 0.3 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.3 + (1 - item.depth) * 0.6 }}
    >
      <div className="animate-float h-full w-full" style={floatVars}>
        <motion.button
          type="button"
          aria-label={`${item.label}: ver producto`}
          aria-expanded={selected}
          onClick={() => {
            setBurst((n) => n + 1);
            onSelect(item);
          }}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          whileHover={{ scale: 1.14 }}
          whileTap={{ scale: 0.86 }}
          style={{ rotateX, rotateY, transformPerspective: 600 }}
          className={cn(
            "pointer-events-auto relative block h-full w-full rounded-full",
            item.depth < 0.4 && "opacity-85 blur-[0.6px] hover:blur-none focus-visible:blur-none",
          )}
        >
          {/* Glow propio del objeto */}
          <span
            className={cn(
              "absolute inset-[12%] rounded-full blur-2xl transition-opacity",
              item.depth > 0.6 ? "bg-primary/35" : "bg-ember/30",
              selected ? "opacity-100" : "opacity-70",
            )}
            aria-hidden="true"
          />
          <SportArt
            kind={item.art}
            className="relative drop-shadow-[0_18px_16px_oklch(0_0_0/0.45)]"
          />
        </motion.button>

        {/* Destellos al hacer clic */}
        <AnimatePresence>
          {burst > 0 && (
            <motion.span
              key={burst}
              className="pointer-events-none absolute left-1/2 top-1/2"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              aria-hidden="true"
            >
              {SPARKS.map((spark, i) => (
                <motion.span
                  key={i}
                  className={cn(
                    "absolute h-2 w-2 rounded-full",
                    spark.warm ? "bg-ember shadow-glow-ember" : "bg-primary shadow-glow",
                  )}
                  initial={{ x: 0, y: 0, scale: 1.6 }}
                  animate={{ x: spark.x, y: spark.y, scale: 0 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              ))}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      {/* Sombra proyectada */}
      <span
        className="absolute left-1/2 top-[108%] h-3 w-2/3 -translate-x-1/2 rounded-[50%] bg-background/70 blur-md"
        aria-hidden="true"
      />
    </motion.div>
  );
}

function SceneCard({
  product,
  placement,
  onClose,
}: {
  product: Product;
  placement: Placement;
  onClose: () => void;
}) {
  const { addToCart, showDetail } = useShop();
  const { openChat } = useChat();
  const oneSize = product.sizes.length === 1;

  // La tarjeta aparece junto al objeto, sin salirse de la pantalla.
  const style = {
    left: `clamp(0.75rem, calc(${placement.x}% - 9rem), calc(100% - 18.75rem))`,
    top: `clamp(7.5rem, calc(${placement.y}% - 6rem), calc(100% - 17rem))`,
  };

  return (
    <motion.div
      role="dialog"
      aria-label={product.name}
      style={style}
      initial={{ opacity: 0, scale: 0.6, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.7, y: 10 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className="glass pointer-events-auto absolute z-30 w-72 rounded-3xl p-4 shadow-float"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar tarjeta de producto"
        className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3 pr-7">
        <span className="h-[4.5rem] w-[4.5rem] rounded-2xl bg-secondary p-2">
          <SportArt kind={product.art} hueShift={product.hueShift} />
        </span>
        <div className="min-w-0">
          <ProductBadges product={product} className="mb-1" />
          <p className="truncate font-bold text-foreground">{product.name}</p>
          <PriceTag product={product} />
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{product.tagline}</p>
      <div className="mt-3 flex gap-2">
        <Button
          variant="neon"
          size="sm"
          className="h-10 flex-1"
          onClick={() => {
            const size = product.sizes[0];
            if (oneSize && size) addToCart(product, size, product.colors[0]?.name ?? "Único");
            else showDetail(product);
            onClose();
          }}
        >
          <ShoppingBag /> {oneSize ? "Añadir" : "Elegir talla"}
        </Button>
        <Button
          variant="glass"
          size="sm"
          className="h-10"
          onClick={() => {
            onClose();
            openChat(`Cuéntame más sobre ${product.name}`);
          }}
        >
          <MessageCircle /> Coach
        </Button>
      </div>
    </motion.div>
  );
}

export default function FloatingScene() {
  const isMobile = useIsMobile();
  const reduced = usePrefersReducedMotion();
  const { play } = useShop();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 50, damping: 16 });
  const my = useSpring(rawY, { stiffness: 50, damping: 16 });

  useEffect(() => {
    if (reduced) return;
    const onPointer = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      rawX.set((event.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((event.clientY / window.innerHeight - 0.5) * 2);
    };
    // En móvil, el giroscopio hace de "cursor".
    const onTilt = (event: DeviceOrientationEvent) => {
      if (event.gamma === null || event.beta === null) return;
      rawX.set(Math.max(-1, Math.min(1, event.gamma / 30)));
      rawY.set(Math.max(-1, Math.min(1, (event.beta - 45) / 30)));
    };
    // iOS exige pedir permiso tras un gesto del usuario.
    const askPermission = () => {
      const ctor = window.DeviceOrientationEvent as unknown as
        | { requestPermission?: () => Promise<string> }
        | undefined;
      if (typeof ctor?.requestPermission === "function") {
        ctor.requestPermission().catch(() => undefined);
      }
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("deviceorientation", onTilt);
    window.addEventListener("pointerup", askPermission, { once: true });
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onTilt);
      window.removeEventListener("pointerup", askPermission);
    };
  }, [reduced, rawX, rawY]);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const visible = ITEMS.flatMap((item) => {
    const placement = isMobile ? item.mobile : item.desktop;
    return placement ? [{ item, placement }] : [];
  });
  const selected = visible.find((entry) => entry.item.id === selectedId);
  const selectedProduct = selected ? getProduct(selected.item.productId) : undefined;

  return (
    <div ref={sceneRef} className="pointer-events-none absolute inset-0 z-10" style={{ perspective: 1000 }}>
      {visible.map(({ item, placement }) => (
        <FloatingObject
          key={item.id}
          item={item}
          placement={placement}
          mx={mx}
          my={my}
          selected={item.id === selectedId}
          onSelect={(picked) => {
            play("pop");
            setSelectedId((current) => (current === picked.id ? null : picked.id));
          }}
        />
      ))}
      <AnimatePresence>
        {selected && selectedProduct && (
          <SceneCard
            key={selected.item.id}
            product={selectedProduct}
            placement={selected.placement}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
