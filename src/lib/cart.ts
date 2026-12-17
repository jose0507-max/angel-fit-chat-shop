/**
 * Reglas del carrito (funciones puras, cubiertas por src/test/cart.test.ts).
 */
import { getProduct, type Product } from "./products";

/** Compra mínima en COP para envío gratis. Valor de ejemplo: ajústalo a la política real. */
export const FREE_SHIPPING_THRESHOLD = 250000;
/** Costo de envío en COP cuando no se alcanza el mínimo. Valor de ejemplo. */
export const SHIPPING_COST = 12900;
export const MAX_QTY_PER_LINE = 10;

export interface CartLine {
  /** Clave única: producto + talla + color. */
  key: string;
  productId: string;
  size: string;
  color: string;
  qty: number;
}

export function lineKey(productId: string, size: string, color: string): string {
  return `${productId}|${size}|${color}`;
}

/** Añade una unidad; si ya existe la misma combinación, suma cantidad (con tope). */
export function addLine(
  lines: readonly CartLine[],
  product: Product,
  size: string,
  color: string,
  qty = 1,
): CartLine[] {
  const key = lineKey(product.id, size, color);
  const existing = lines.find((l) => l.key === key);
  if (existing) {
    return lines.map((l) =>
      l.key === key ? { ...l, qty: Math.min(MAX_QTY_PER_LINE, l.qty + qty) } : l,
    );
  }
  return [
    ...lines,
    { key, productId: product.id, size, color, qty: Math.min(MAX_QTY_PER_LINE, Math.max(1, qty)) },
  ];
}

/** Cambia la cantidad de una línea; 0 o menos la elimina. */
export function setLineQty(lines: readonly CartLine[], key: string, qty: number): CartLine[] {
  if (qty <= 0) return lines.filter((l) => l.key !== key);
  return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY_PER_LINE, qty) } : l));
}

export function countItems(lines: readonly CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}

export function subtotal(lines: readonly CartLine[]): number {
  return lines.reduce((sum, l) => sum + (getProduct(l.productId)?.price ?? 0) * l.qty, 0);
}

/** Lo que el cliente ahorra frente a los precios anteriores. */
export function savings(lines: readonly CartLine[]): number {
  return lines.reduce((sum, l) => {
    const p = getProduct(l.productId);
    if (!p?.compareAt || p.compareAt <= p.price) return sum;
    return sum + (p.compareAt - p.price) * l.qty;
  }, 0);
}

export interface ShippingProgress {
  /** Cuánto falta para envío gratis (0 si ya se alcanzó). */
  remaining: number;
  /** Avance de 0 a 100. */
  percent: number;
  unlocked: boolean;
}

export function shippingProgress(amount: number): ShippingProgress {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - amount);
  const percent = Math.min(100, Math.round((amount / FREE_SHIPPING_THRESHOLD) * 100));
  return { remaining, percent, unlocked: remaining === 0 };
}

export function shippingCost(amount: number): number {
  if (amount <= 0) return 0;
  return amount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
}

export function total(lines: readonly CartLine[]): number {
  const sub = subtotal(lines);
  return sub + shippingCost(sub);
}

/** Productos que completan el outfit y todavía no están en el carrito. */
export function outfitSuggestions(lines: readonly CartLine[], limit = 3): Product[] {
  const inCart = new Set(lines.map((l) => l.productId));
  const seen = new Set<string>();
  const result: Product[] = [];
  for (const line of lines) {
    for (const id of getProduct(line.productId)?.pairsWith ?? []) {
      if (inCart.has(id) || seen.has(id)) continue;
      const product = getProduct(id);
      if (!product) continue;
      seen.add(id);
      result.push(product);
      if (result.length >= limit) return result;
    }
  }
  return result;
}
