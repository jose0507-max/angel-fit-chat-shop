import { motion } from "framer-motion";
import { Minus, Plus, Sparkles, Trash2, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  countItems,
  outfitSuggestions,
  savings,
  shippingCost,
  shippingProgress,
  subtotal,
  total,
} from "@/lib/cart";
import { formatPrice, getProduct } from "@/lib/products";
import { useChat } from "@/store/chat";
import { useShop } from "@/store/shop";

import { SportArt } from "./SportArt";

/** Panel lateral del carrito con envío gratis, sugerencias de outfit y total. */
export function CartDrawer() {
  const { lines, setQty, cartOpen, setCartOpen, addToCart, showDetail } = useShop();
  const { openChat } = useChat();

  const count = countItems(lines);
  const sub = subtotal(lines);
  const progress = shippingProgress(sub);
  const shipping = shippingCost(sub);
  const saved = savings(lines);
  const suggestions = outfitSuggestions(lines, 3);

  const askCoach = (prompt: string) => {
    setCartOpen(false);
    openChat(prompt);
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 border-glass-border bg-background/90 p-0 backdrop-blur-2xl sm:max-w-md"
      >
        <SheetHeader className="border-b border-glass-border px-5 py-4 text-left">
          <SheetTitle className="display text-3xl">Tu carrito</SheetTitle>
          <SheetDescription>
            {count === 0 ? "Todavía no has añadido nada." : `${count} ${count === 1 ? "producto" : "productos"} listos para entrenar.`}
          </SheetDescription>
        </SheetHeader>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="animate-float h-28 w-28">
              <SportArt kind="shoe" />
            </div>
            <p className="display text-2xl text-foreground">Tu carrito quiere estrenar</p>
            <p className="text-sm text-muted-foreground">
              Cuéntale a tu coach qué entrenas y te arma el outfit en segundos.
            </p>
            <Button variant="neon" className="h-12 px-6" onClick={() => askCoach("Recomiéndame un outfit")}>
              <Sparkles /> Pídele ideas a tu coach
            </Button>
          </div>
        ) : (
          <>
            <div className="thin-scrollbar flex-1 overflow-y-auto px-5 py-4">
              {/* Barra de progreso hacia el envío gratis */}
              <div className="rounded-2xl border border-glass-border bg-secondary/60 p-3.5">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Truck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {progress.unlocked
                    ? "¡Tienes envío gratis! 🎉"
                    : `Te faltan ${formatPrice(progress.remaining)} para el envío gratis`}
                </p>
                <div
                  className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-background"
                  role="progressbar"
                  aria-label="Avance hacia el envío gratis"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress.percent}
                >
                  <motion.div
                    className="h-full rounded-full bg-brand"
                    initial={false}
                    animate={{ width: `${progress.percent}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 20 }}
                  />
                </div>
              </div>

              <ul className="mt-4 space-y-3" aria-label="Productos en el carrito">
                {lines.map((line) => {
                  const product = getProduct(line.productId);
                  if (!product) return null;
                  return (
                    <li
                      key={line.key}
                      className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3 rounded-2xl border border-glass-border bg-card/60 p-3"
                    >
                      <span className="h-16 w-16 rounded-xl bg-secondary p-2">
                        <SportArt kind={product.art} hueShift={product.hueShift} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-bold text-foreground">{product.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Talla {line.size} · {line.color}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Quitar ${product.name} del carrito`}
                            onClick={() => setQty(line.key, 0)}
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1 rounded-full border border-glass-border p-0.5">
                            <button
                              type="button"
                              aria-label={`Quitar una unidad de ${product.name}`}
                              onClick={() => setQty(line.key, line.qty - 1)}
                              className="grid h-7 w-7 place-items-center rounded-full text-foreground hover:bg-accent"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold" aria-label={`Cantidad: ${line.qty}`}>
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Añadir una unidad de ${product.name}`}
                              onClick={() => setQty(line.key, line.qty + 1)}
                              className="grid h-7 w-7 place-items-center rounded-full text-foreground hover:bg-accent"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="font-extrabold text-foreground">
                            {formatPrice(product.price * line.qty)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {suggestions.length > 0 && (
                <section className="mt-6" aria-labelledby="cart-outfit">
                  <h3 id="cart-outfit" className="display text-xl text-foreground">
                    Completa tu outfit
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {suggestions.map((product) => {
                      const oneSize = product.sizes.length === 1;
                      return (
                        <li
                          key={product.id}
                          className="grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-dashed border-primary/40 p-2.5"
                        >
                          <span className="h-12 w-12 rounded-xl bg-secondary p-1.5">
                            <SportArt kind={product.art} hueShift={product.hueShift} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-foreground">{product.name}</span>
                            <span className="block text-sm text-muted-foreground">{formatPrice(product.price)}</span>
                          </span>
                          <Button
                            size="sm"
                            variant="glass"
                            aria-label={oneSize ? `Añadir ${product.name}` : `Elegir talla de ${product.name}`}
                            onClick={() => {
                              const size = product.sizes[0];
                              const color = product.colors[0]?.name ?? "Único";
                              if (oneSize && size) addToCart(product, size, color);
                              else showDetail(product);
                            }}
                          >
                            <Plus /> {oneSize ? "Añadir" : "Elegir talla"}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>

            <div className="space-y-2 border-t border-glass-border px-5 py-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatPrice(sub)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Envío</span>
                <span className={shipping === 0 ? "font-bold text-primary" : undefined}>
                  {shipping === 0 ? "Gratis" : formatPrice(shipping)}
                </span>
              </div>
              {saved > 0 && (
                <div className="flex justify-between font-semibold text-ember">
                  <span>Ahorras hoy</span>
                  <span>{formatPrice(saved)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-1 text-foreground">
                <span className="text-base font-bold">Total</span>
                <span className="text-2xl font-extrabold">{formatPrice(total(lines))}</span>
              </div>
              <Button
                variant="neon"
                className="mt-2 h-14 w-full text-base"
                onClick={() => askCoach("Quiero finalizar mi compra")}
              >
                Finalizar con mi coach
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
