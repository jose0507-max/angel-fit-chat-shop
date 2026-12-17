import { Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { useShop } from "@/store/shop";

import { CartButton } from "./CartButton";
import { Logo } from "./Logo";
import { OfferBanner } from "./OfferBanner";

/** Cabecera fija: oferta con cuenta regresiva, logo, tema, sonido y carrito. */
export function Header() {
  const { theme, toggleTheme, soundOn, toggleSound } = useShop();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const iconButton =
    "glass grid h-11 w-11 place-items-center rounded-full text-foreground transition-colors hover:border-primary hover:text-primary";

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <OfferBanner />
      <div
        className={cn(
          "transition-[background-color,backdrop-filter,border-color] duration-300",
          scrolled ? "border-b border-glass-border bg-background/75 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
          <a href="#inicio" aria-label="Angel Sport, ir al inicio" className="min-w-0 justify-self-start rounded-xl text-foreground">
            <Logo />
          </a>
          <nav aria-label="Preferencias y carrito" className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Desactivar sonidos" : "Activar sonidos"}
              className={cn(iconButton, "hidden sm:grid")}
            >
              {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={(event) => toggleTheme({ x: event.clientX, y: event.clientY })}
              aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              className={iconButton}
            >
              {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <CartButton />
          </nav>
        </div>
      </div>
    </header>
  );
}
