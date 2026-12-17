import { Check, Eye, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { BADGE_LABEL, discountPercent, formatPrice, type Product } from "@/lib/products";
import { cn } from "@/lib/utils";
import { useShop } from "@/store/shop";

import { SportArt } from "./SportArt";

/** Selección de talla y color de un producto, con la acción de añadir al carrito. */
export function useProductSelection(product: Product) {
  const { addToCart } = useShop();
  const oneSize = product.sizes.length === 1;
  const [size, setSize] = useState<string | null>(oneSize ? (product.sizes[0] ?? null) : null);
  const [color, setColor] = useState<string>(product.colors[0]?.name ?? "Único");
  const [needsSize, setNeedsSize] = useState(false);
  const [added, setAdded] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const pickSize = (value: string) => {
    setSize(value);
    setNeedsSize(false);
  };

  /** Devuelve true si se añadió; false si falta elegir talla. */
  const add = (): boolean => {
    if (!size) {
      setNeedsSize(true);
      return false;
    }
    addToCart(product, size, color);
    setAdded(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1600);
    return true;
  };

  return { size, pickSize, color, setColor, needsSize, added, add, oneSize };
}

export function ProductBadges({ product, className }: { product: Product; className?: string }) {
  const discount = discountPercent(product);
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {product.badges.map((badge) => (
        <span
          key={badge}
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
            badge === "discount" && "bg-ember-gradient text-ember-foreground",
            badge === "bestseller" && "bg-primary text-primary-foreground",
            badge === "last-units" && "border border-ember/60 bg-background/80 text-ember",
            badge === "new" && "border border-primary/60 bg-background/80 text-primary",
          )}
        >
          {badge === "discount" && discount > 0 ? `-${discount}%` : BADGE_LABEL[badge]}
        </span>
      ))}
    </div>
  );
}

export function PriceTag({ product, className }: { product: Product; className?: string }) {
  return (
    <p className={cn("flex items-baseline gap-2", className)}>
      <span className="text-lg font-extrabold text-foreground">{formatPrice(product.price)}</span>
      {product.compareAt ? (
        <span className="text-sm text-muted-foreground line-through">
          <span className="sr-only">Antes </span>
          {formatPrice(product.compareAt)}
        </span>
      ) : null}
    </p>
  );
}

interface SelectorsProps {
  product: Product;
  selection: ReturnType<typeof useProductSelection>;
  compact?: boolean;
}

export function ProductSelectors({ product, selection, compact = false }: SelectorsProps) {
  const { size, pickSize, color, setColor, needsSize, oneSize } = selection;
  return (
    <div className="space-y-2.5">
      {!oneSize && (
        <div>
          <p className={cn("mb-1.5 text-xs font-semibold", needsSize ? "text-ember" : "text-muted-foreground")} aria-live="polite">
            {needsSize ? "👆 Elige tu talla" : "Talla"}
          </p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Talla de ${product.name}`}>
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => pickSize(s)}
                className={cn(
                  "min-w-9 rounded-lg border px-2 text-xs font-bold transition-colors",
                  compact ? "h-8" : "h-9",
                  size === s
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background/50 text-foreground hover:border-primary/70",
                  needsSize && size !== s && "border-ember/60",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      {product.colors.length > 1 && (
        <div className="flex items-center gap-2" role="group" aria-label={`Color de ${product.name}`}>
          {product.colors.map((c) => (
            <button
              key={c.name}
              type="button"
              aria-pressed={color === c.name}
              aria-label={`Color ${c.name}`}
              title={c.name}
              onClick={() => setColor(c.name)}
              className={cn(
                "grid h-7 w-7 place-items-center rounded-full border-2 transition-transform hover:scale-110",
                color === c.name ? "border-primary" : "border-transparent",
              )}
            >
              <span
                className="h-4.5 w-4.5 rounded-full border border-foreground/25"
                style={{ backgroundColor: c.swatch }}
              />
            </button>
          ))}
          <span className="text-xs text-muted-foreground">{color}</span>
        </div>
      )}
    </div>
  );
}

interface ProductCardProps {
  product: Product;
  /** "chat": tarjeta compacta para el carrusel del chat. "grid": tarjeta de la colección. */
  variant?: "chat" | "grid";
  className?: string;
}

export function ProductCard({ product, variant = "grid", className }: ProductCardProps) {
  const { showDetail } = useShop();
  const selection = useProductSelection(product);
  const compact = variant === "chat";

  return (
    <article
      aria-label={product.name}
      className={cn(
        "group/card relative flex flex-col overflow-hidden rounded-3xl border border-glass-border bg-card/70 backdrop-blur-md transition-shadow duration-300 hover:shadow-glow",
        compact ? "w-60 shrink-0 snap-start" : "h-full",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden bg-secondary/70", compact ? "h-36" : "h-52")}>
        <div className="absolute inset-0 bg-stage opacity-80" aria-hidden="true" />
        <div
          className="absolute left-1/2 top-1/2 h-2/3 w-2/3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className={cn(
            "absolute inset-0 m-auto transition-transform duration-500 ease-out group-hover/card:-translate-y-1.5 group-hover/card:rotate-[-6deg] group-hover/card:scale-110",
            compact ? "h-24 w-24" : "h-36 w-36",
          )}
        >
          <SportArt kind={product.art} hueShift={product.hueShift} className="drop-shadow-[0_14px_18px_oklch(0_0_0/0.45)]" />
        </div>
        <ProductBadges product={product} className="absolute left-3 top-3 right-3" />
      </div>

      <div className={cn("flex flex-1 flex-col gap-3", compact ? "p-3.5" : "p-5")}>
        <div className="min-w-0">
          <h3 className={cn("truncate font-bold text-foreground", compact ? "text-sm" : "text-lg")}>
            {product.name}
          </h3>
          <p className={cn("text-muted-foreground", compact ? "truncate text-xs" : "mt-0.5 text-sm")}>
            {product.tagline}
          </p>
          <PriceTag product={product} className="mt-1.5" />
        </div>

        <ProductSelectors product={product} selection={selection} compact={compact} />

        <div className="mt-auto flex gap-2 pt-1">
          <Button
            type="button"
            variant="neon"
            size={compact ? "sm" : "default"}
            className={cn("flex-1", !compact && "h-11")}
            onClick={selection.add}
          >
            {selection.added ? <Check /> : <ShoppingBag />}
            <span aria-live="polite">{selection.added ? "¡Añadido!" : "Añadir al carrito"}</span>
          </Button>
          <Button
            type="button"
            variant="glass"
            size={compact ? "sm" : "default"}
            className={cn(compact ? "w-8 px-0" : "h-11 w-11 px-0")}
            aria-label={`Ver detalle de ${product.name}`}
            onClick={() => showDetail(product)}
          >
            <Eye />
          </Button>
        </div>
      </div>
    </article>
  );
}
