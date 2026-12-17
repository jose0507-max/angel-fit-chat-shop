import { createFileRoute } from "@tanstack/react-router";

import { CartDrawer } from "@/components/angel/CartDrawer";
import { ChatLauncher } from "@/components/angel/ChatLauncher";
import { ChatWindow } from "@/components/angel/ChatWindow";
import { Collection } from "@/components/angel/Collection";
import { CustomCursor } from "@/components/angel/CustomCursor";
import { Footer } from "@/components/angel/Footer";
import { Header } from "@/components/angel/Header";
import { Hero } from "@/components/angel/Hero";
import { OutfitSection } from "@/components/angel/OutfitSection";
import { ProductDetail } from "@/components/angel/ProductDetail";
import { SocialProof } from "@/components/angel/SocialProof";
import { WingsEasterEgg } from "@/components/angel/WingsEasterEgg";
import type { Category } from "@/lib/products";
import { ChatProvider } from "@/store/chat";
import { ShopProvider } from "@/store/shop";

const CATEGORIES: readonly Category[] = ["calzado", "ropa", "accesorios", "equipo"];

function toCategory(value: unknown): Category | undefined {
  return CATEGORIES.find((c) => c === value);
}

const TITLE = "Angel Sport · Rinde como un campeón, luce como un ángel";
const DESCRIPTION =
  "Ropa y calzado deportivo con envío gratis desde $250.000. Habla con tu coach de moda deportiva y arma tu outfit en segundos.";

export const Route = createFileRoute("/")({
  // El filtro de la colección vive en la URL (?cat=calzado).
  validateSearch: (search: Record<string, unknown>): { cat?: Category } => {
    const cat = toCategory(search["cat"]);
    return cat ? { cat } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { cat } = Route.useSearch();

  return (
    <ShopProvider>
      <ChatProvider>
        <a
          href="#coleccion"
          className="sr-only z-[60] rounded-full bg-primary px-4 py-2 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Saltar a la colección
        </a>
        <Header />
        <main>
          <Hero />
          <Collection category={cat} />
          <OutfitSection />
        </main>
        <Footer />

        {/* Capas flotantes */}
        <SocialProof />
        <ChatLauncher />
        <ChatWindow />
        <CartDrawer />
        <ProductDetail />
        <WingsEasterEgg />
        <CustomCursor />
      </ChatProvider>
    </ShopProvider>
  );
}
