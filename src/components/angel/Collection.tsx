import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { PRODUCTS, type Category } from "@/lib/products";
import { cn } from "@/lib/utils";

import { ProductCard } from "./ProductCard";

const FILTERS: { value: Category | undefined; label: string }[] = [
  { value: undefined, label: "Todo" },
  { value: "calzado", label: "👟 Calzado" },
  { value: "ropa", label: "👕 Ropa" },
  { value: "accesorios", label: "🧢 Accesorios" },
  { value: "equipo", label: "🏋️ Equipo" },
];

/** Colección con filtro por categoría (el filtro vive en la URL: ?cat=calzado). */
export function Collection({ category }: { category: Category | undefined }) {
  const products = category ? PRODUCTS.filter((p) => p.category === category) : PRODUCTS;

  return (
    <section id="coleccion" aria-labelledby="coleccion-title" className="relative mx-auto max-w-7xl scroll-mt-28 px-4 py-20 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7 }}
        className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
      >
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-primary">Nueva colección</p>
          <h2 id="coleccion-title" className="display mt-2 text-5xl text-foreground sm:text-7xl">
            Hecha para <span className="text-gradient pr-2">volar</span>
          </h2>
        </div>
        <nav aria-label="Filtrar por categoría" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 md:mx-0 md:px-0">
          {FILTERS.map((filter) => {
            const active = filter.value === category;
            return (
              <Link
                key={filter.label}
                to="/"
                search={filter.value ? { cat: filter.value } : {}}
                resetScroll={false}
                replace
                aria-current={active ? "true" : undefined}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-all",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-glow"
                    : "border-glass-border bg-secondary/50 text-foreground hover:border-primary",
                )}
              >
                {filter.label}
              </Link>
            );
          })}
        </nav>
      </motion.div>

      <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((product, index) => (
          <motion.li
            key={product.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: (index % 4) * 0.07 }}
          >
            <ProductCard product={product} />
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
