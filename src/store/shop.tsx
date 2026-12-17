/**
 * Estado global de la tienda: carrito, tema, sonido y efectos.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import { addLine, setLineQty, type CartLine } from "@/lib/cart";
import { getProduct, type Product } from "@/lib/products";
import { playSound, type SoundName } from "@/lib/sound";

type Theme = "dark" | "light";

interface ShopContextValue {
  lines: CartLine[];
  addToCart: (product: Product, size: string, color: string) => void;
  setQty: (key: string, qty: number) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  /** Cambia cada vez que se añade algo (para animar el contador). */
  cartPulse: number;
  detailProduct: Product | null;
  showDetail: (product: Product | null) => void;
  theme: Theme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  soundOn: boolean;
  toggleSound: () => void;
  play: (name: SoundName) => void;
  /** Cambia cada vez que se dispara el easter egg de las alas. */
  wingsKey: number;
  triggerWings: () => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const CART_KEY = "angel-sport:cart";
const THEME_KEY = "angel-sport:theme";
const SOUND_KEY = "angel-sport:sound";

function readCart(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        typeof l === "object" &&
        l !== null &&
        typeof (l as CartLine).key === "string" &&
        typeof (l as CartLine).qty === "number" &&
        getProduct((l as CartLine).productId) !== undefined,
    );
  } catch {
    return [];
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(0);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [theme, setTheme] = useState<Theme>("dark");
  const [soundOn, setSoundOn] = useState(false);
  const [wingsKey, setWingsKey] = useState(0);
  const soundRef = useRef(false);

  // El almacenamiento del navegador se lee después de hidratar para no desalinear el SSR.
  useEffect(() => {
    setLines(readCart());
    const savedTheme = window.localStorage.getItem(THEME_KEY);
    if (savedTheme === "light") {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    }
    const savedSound = window.localStorage.getItem(SOUND_KEY) === "on";
    soundRef.current = savedSound;
    setSoundOn(savedSound);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(CART_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const play = useCallback((name: SoundName) => {
    if (soundRef.current) playSound(name);
  }, []);

  const addToCart = useCallback(
    (product: Product, size: string, color: string) => {
      setLines((prev) => addLine(prev, product, size, color));
      setCartPulse((n) => n + 1);
      play("add");
    },
    [play],
  );

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => setLineQty(prev, key, qty));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: Theme = theme === "dark" ? "light" : "dark";
      const apply = () => {
        document.documentElement.classList.toggle("dark", next === "dark");
        setTheme(next);
      };
      window.localStorage.setItem(THEME_KEY, next);
      play("toggle");
      const root = document.documentElement;
      if (origin) {
        root.style.setProperty("--reveal-x", `${origin.x}px`);
        root.style.setProperty("--reveal-y", `${origin.y}px`);
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Revelado circular si el navegador soporta View Transitions.
      if (!reduce && typeof document.startViewTransition === "function") {
        document.startViewTransition(() => flushSync(apply));
      } else {
        apply();
      }
    },
    [theme, play],
  );

  const toggleSound = useCallback(() => {
    const next = !soundRef.current;
    soundRef.current = next;
    setSoundOn(next);
    window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    if (next) playSound("pop");
  }, []);

  const triggerWings = useCallback(() => {
    setWingsKey((n) => n + 1);
    play("wings");
  }, [play]);

  const value = useMemo<ShopContextValue>(
    () => ({
      lines,
      addToCart,
      setQty,
      clearCart,
      cartOpen,
      setCartOpen,
      cartPulse,
      detailProduct,
      showDetail: setDetailProduct,
      theme,
      toggleTheme,
      soundOn,
      toggleSound,
      play,
      wingsKey,
      triggerWings,
    }),
    [
      lines,
      addToCart,
      setQty,
      clearCart,
      cartOpen,
      cartPulse,
      detailProduct,
      theme,
      toggleTheme,
      soundOn,
      toggleSound,
      play,
      wingsKey,
      triggerWings,
    ],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop debe usarse dentro de <ShopProvider>");
  return ctx;
}
