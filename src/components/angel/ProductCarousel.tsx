import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

import type { Product } from "@/lib/products";

import { ProductCard } from "./ProductCard";

/** Carrusel horizontal de tarjetas de producto dentro del chat. */
export function ProductCarousel({ products }: { products: Product[] }) {
  const track = useRef<HTMLDivElement>(null);
  const scrollBy = (direction: 1 | -1) => {
    track.current?.scrollBy({ left: direction * 252, behavior: "smooth" });
  };

  if (products.length === 0) return null;

  return (
    <div className="relative -mx-4" role="group" aria-label="Productos recomendados">
      <div
        ref={track}
        tabIndex={0}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 py-1"
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} variant="chat" />
        ))}
      </div>
      {products.length > 1 && (
        <div className="mt-2 flex justify-end gap-2 px-4">
          <button
            type="button"
            aria-label="Productos anteriores"
            onClick={() => scrollBy(-1)}
            className="glass grid h-8 w-8 place-items-center rounded-full text-foreground transition-colors hover:bg-accent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Más productos"
            onClick={() => scrollBy(1)}
            className="glass grid h-8 w-8 place-items-center rounded-full text-foreground transition-colors hover:bg-accent"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
