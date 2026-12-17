import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";

import { countItems, subtotal } from "@/lib/cart";
import { formatPrice, getProduct } from "@/lib/products";
import { useShop } from "@/store/shop";

import { SportArt } from "./SportArt";

/** Carrito flotante con contador animado y mini vista previa al pasar el cursor. */
export function CartButton() {
  const { lines, setCartOpen, cartPulse } = useShop();
  const count = countItems(lines);

  return (
    <div className="group/cart relative">
      <motion.button
        key={cartPulse}
        type="button"
        onClick={() => setCartOpen(true)}
        aria-label={count > 0 ? `Abrir carrito, ${count} productos` : "Abrir carrito, vacío"}
        initial={cartPulse > 0 ? { scale: 1.35, rotate: -12 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 12 }}
        className="glass relative grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        <ShoppingBag className="h-5 w-5" />
        <AnimatePresence mode="popLayout">
          {count > 0 && (
            <motion.span
              key={count}
              initial={{ scale: 0, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
              className="absolute -right-1.5 -top-1.5 grid h-5.5 min-w-5.5 place-items-center rounded-full bg-ember-gradient px-1 text-[11px] font-extrabold text-ember-foreground"
              aria-hidden="true"
            >
              {count}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Mini vista previa (solo escritorio, al pasar el cursor) */}
      {count > 0 && (
        <div className="pointer-events-none invisible absolute right-0 top-full z-50 hidden w-72 translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover/cart:pointer-events-auto group-hover/cart:visible group-hover/cart:translate-y-0 group-hover/cart:opacity-100 md:block">
          <div className="glass rounded-2xl p-3 shadow-float">
            <ul className="space-y-2">
              {lines.slice(0, 3).map((line) => {
                const product = getProduct(line.productId);
                if (!product) return null;
                return (
                  <li key={line.key} className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-2.5">
                    <span className="h-10 w-10 rounded-xl bg-secondary p-1.5">
                      <SportArt kind={product.art} hueShift={product.hueShift} />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-foreground">{product.name}</span>
                      <span className="block text-xs text-muted-foreground">
                        {line.qty} × {line.size}
                      </span>
                    </span>
                    <span className="text-sm font-bold text-foreground">{formatPrice(product.price * line.qty)}</span>
                  </li>
                );
              })}
            </ul>
            {lines.length > 3 && (
              <p className="mt-2 text-xs text-muted-foreground">y {lines.length - 3} más…</p>
            )}
            <div className="mt-3 flex items-center justify-between border-t border-glass-border pt-2.5 text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-extrabold text-foreground">{formatPrice(subtotal(lines))}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
