import { describe, expect, it } from "vitest";

import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_COST,
  addLine,
  countItems,
  outfitSuggestions,
  setLineQty,
  shippingCost,
  shippingProgress,
  subtotal,
  total,
  type CartLine,
} from "@/lib/cart";
import { discountPercent, formatPrice, getProduct } from "@/lib/products";

const tee = getProduct("aero-wing-tee")!;
const shoe = getProduct("seraph-run-x")!;

describe("carrito", () => {
  it("suma la cantidad cuando se repite producto, talla y color", () => {
    let lines: CartLine[] = [];
    lines = addLine(lines, tee, "M", "Volt");
    lines = addLine(lines, tee, "M", "Volt");
    lines = addLine(lines, tee, "L", "Volt");
    expect(lines).toHaveLength(2);
    expect(countItems(lines)).toBe(3);
    expect(subtotal(lines)).toBe(tee.price * 3);
  });

  it("elimina la línea cuando la cantidad llega a cero", () => {
    const lines = addLine([], tee, "M", "Volt");
    expect(setLineQty(lines, lines[0]!.key, 0)).toEqual([]);
  });

  it("cobra envío por debajo del mínimo y lo regala al alcanzarlo", () => {
    expect(shippingCost(FREE_SHIPPING_THRESHOLD - 1)).toBe(SHIPPING_COST);
    expect(shippingCost(FREE_SHIPPING_THRESHOLD)).toBe(0);
    expect(shippingCost(0)).toBe(0);

    const cheap = addLine([], tee, "M", "Volt");
    expect(total(cheap)).toBe(tee.price + SHIPPING_COST);
    const big = addLine([], shoe, "42", "Volt");
    expect(total(big)).toBe(shoe.price);
  });

  it("calcula el avance hacia el envío gratis", () => {
    expect(shippingProgress(FREE_SHIPPING_THRESHOLD / 2)).toEqual({
      remaining: FREE_SHIPPING_THRESHOLD / 2,
      percent: 50,
      unlocked: false,
    });
    expect(shippingProgress(FREE_SHIPPING_THRESHOLD * 2)).toEqual({
      remaining: 0,
      percent: 100,
      unlocked: true,
    });
  });

  it("sugiere productos del outfit que no están en el carrito", () => {
    const lines = addLine(addLine([], tee, "M", "Volt"), shoe, "42", "Volt");
    const ids = outfitSuggestions(lines, 10).map((p) => p.id);
    expect(ids).not.toContain(tee.id);
    expect(ids).not.toContain(shoe.id);
    expect(ids).toContain("sprint-flow-short");
  });
});

describe("precios", () => {
  it("muestra pesos colombianos con punto de miles", () => {
    expect(formatPrice(389900)).toBe("$389.900");
    expect(formatPrice(34900)).toBe("$34.900");
    expect(formatPrice(1250000)).toBe("$1.250.000");
  });

  it("calcula el porcentaje de descuento", () => {
    expect(discountPercent(tee)).toBe(30);
    expect(discountPercent(getProduct("halo-cap")!)).toBe(0);
  });
});
