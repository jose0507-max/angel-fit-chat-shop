import { Check, MessageCircle, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatPrice, getProducts, type Product } from "@/lib/products";
import { useChat } from "@/store/chat";
import { useShop } from "@/store/shop";

import { PriceTag, ProductBadges, ProductSelectors, useProductSelection } from "./ProductCard";
import { SportArt } from "./SportArt";

function DetailBody({ product }: { product: Product }) {
  const { showDetail } = useShop();
  const { openChat } = useChat();
  const selection = useProductSelection(product);
  const pairs = getProducts(product.pairsWith);

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="relative grid min-h-56 place-items-center overflow-hidden rounded-3xl bg-secondary/70">
        <div className="absolute inset-0 bg-stage" aria-hidden="true" />
        <div className="animate-float relative h-44 w-44 sm:h-56 sm:w-56">
          <SportArt kind={product.art} hueShift={product.hueShift} className="drop-shadow-[0_20px_24px_oklch(0_0_0/0.5)]" />
        </div>
        <ProductBadges product={product} className="absolute left-3 top-3" />
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <DialogHeader className="text-left">
          <DialogTitle className="display text-4xl">{product.name}</DialogTitle>
          <DialogDescription className="text-base">{product.tagline}</DialogDescription>
        </DialogHeader>
        <PriceTag product={product} className="[&>span:first-child]:text-3xl" />
        <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
        <ProductSelectors product={product} selection={selection} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="neon" className="h-12 flex-1" onClick={selection.add}>
            {selection.added ? <Check /> : <ShoppingBag />}
            <span aria-live="polite">{selection.added ? "¡Añadido!" : "Añadir al carrito"}</span>
          </Button>
          <Button
            variant="glass"
            className="h-12"
            onClick={() => {
              showDetail(null);
              openChat(`Cuéntame más sobre ${product.name}`);
            }}
          >
            <MessageCircle /> Preguntar al coach
          </Button>
        </div>

        {pairs.length > 0 && (
          <section aria-labelledby="detail-outfit">
            <h3 id="detail-outfit" className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Completa tu outfit
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {pairs.map((pair) => (
                <li key={pair.id}>
                  <button
                    type="button"
                    onClick={() => showDetail(pair)}
                    className="flex items-center gap-2 rounded-full border border-glass-border bg-secondary/60 py-1 pl-1 pr-3 text-left text-xs transition-colors hover:border-primary"
                  >
                    <span className="h-8 w-8 rounded-full bg-background p-1">
                      <SportArt kind={pair.art} hueShift={pair.hueShift} />
                    </span>
                    <span>
                      <span className="block font-semibold text-foreground">{pair.name}</span>
                      <span className="block text-muted-foreground">{formatPrice(pair.price)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/** Ventana con el detalle de un producto. */
export function ProductDetail() {
  const { detailProduct, showDetail } = useShop();
  return (
    <Dialog open={detailProduct !== null} onOpenChange={(open) => !open && showDetail(null)}>
      <DialogContent className="max-h-[92dvh] max-w-3xl overflow-y-auto rounded-3xl border-glass-border bg-background/95 backdrop-blur-2xl sm:rounded-[2rem]">
        {/* La clave reinicia talla y color al cambiar de producto */}
        {detailProduct && <DetailBody key={detailProduct.id} product={detailProduct} />}
      </DialogContent>
    </Dialog>
  );
}
