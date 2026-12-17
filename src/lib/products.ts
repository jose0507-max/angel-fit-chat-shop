/**
 * Catálogo de demostración de Angel Sport.
 * Los productos, precios e insignias son de ejemplo: sustitúyelos por el catálogo real.
 */

export type ArtKind =
  | "shoe"
  | "shirt"
  | "shorts"
  | "cap"
  | "bottle"
  | "dumbbell"
  | "ball"
  | "medal"
  | "watch"
  | "bolt";

export type Category = "calzado" | "ropa" | "accesorios" | "equipo";

export type BadgeKind = "bestseller" | "last-units" | "discount" | "new";

export interface ProductColor {
  name: string;
  /** Color del producto físico (dato del catálogo, no un token de la interfaz). */
  swatch: string;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  art: ArtKind;
  /** Giro de tono aplicado a la ilustración para diferenciar productos que comparten arte. */
  hueShift: number;
  /** Precio actual en pesos colombianos (COP). */
  price: number;
  /** Precio anterior en COP, si el producto está rebajado. */
  compareAt?: number;
  badges: BadgeKind[];
  sizes: string[];
  colors: ProductColor[];
  /** Ids de productos que completan el outfit. */
  pairsWith: string[];
  /** Palabras clave que usa el coach simulado para recomendar. */
  keywords: string[];
}

const SHOE_SIZES = ["38", "39", "40", "41", "42", "43", "44"];
const APPAREL_SIZES = ["S", "M", "L", "XL"];
const ONE_SIZE = ["Única"];

export const PRODUCTS: Product[] = [
  {
    id: "seraph-run-x",
    name: "Seraph Run X",
    tagline: "Tenis de running con retorno de energía",
    description:
      "Mediasuela reactiva, malla transpirable y un ajuste que abraza el pie. Hechos para tus kilómetros más rápidos.",
    category: "calzado",
    art: "shoe",
    hueShift: 0,
    price: 389900,
    compareAt: 459900,
    badges: ["bestseller", "discount"],
    sizes: SHOE_SIZES,
    colors: [
      { name: "Volt", swatch: "#c8ff2e" },
      { name: "Noche", swatch: "#1b2040" },
      { name: "Fuego", swatch: "#ff6a2b" },
    ],
    pairsWith: ["volt-compress", "sprint-flow-short", "aero-wing-tee"],
    keywords: ["tenis", "zapatilla", "zapatillas", "calzado", "correr", "running", "zapatos", "rendir"],
  },
  {
    id: "halo-trainer",
    name: "Halo Trainer",
    tagline: "Tenis de gimnasio, estables y ligeros",
    description:
      "Base plana para levantar con seguridad y amortiguación suave para saltar. Tu par de todos los días en el gym.",
    category: "calzado",
    art: "shoe",
    hueShift: 150,
    price: 329900,
    badges: ["last-units"],
    sizes: SHOE_SIZES,
    colors: [
      { name: "Hielo", swatch: "#dff4ff" },
      { name: "Magenta", swatch: "#ff3d9a" },
    ],
    pairsWith: ["titan-grip", "aero-wing-tee", "hydra-glow"],
    keywords: ["tenis", "zapatilla", "zapatillas", "calzado", "gym", "gimnasio", "pesas", "crossfit", "zapatos"],
  },
  {
    id: "aero-wing-tee",
    name: "Aero Wing Tee",
    tagline: "Camiseta ultraligera de secado rápido",
    description:
      "Tejido que evacua el sudor en segundos y costuras planas que no rozan. Ligera como un par de alas.",
    category: "ropa",
    art: "shirt",
    hueShift: 0,
    price: 99900,
    compareAt: 142900,
    badges: ["discount"],
    sizes: APPAREL_SIZES,
    colors: [
      { name: "Volt", swatch: "#c8ff2e" },
      { name: "Blanco halo", swatch: "#f2f7ff" },
      { name: "Noche", swatch: "#1b2040" },
    ],
    pairsWith: ["sprint-flow-short", "halo-cap", "seraph-run-x"],
    keywords: ["camiseta", "camisa", "ropa", "tee", "top", "polo", "verme", "lucir"],
  },
  {
    id: "sprint-flow-short",
    name: "Sprint Flow Short",
    tagline: "Short con malla interior y bolsillo seguro",
    description:
      "Corte de 5 pulgadas, cintura elástica y un bolsillo trasero con cierre para tus llaves o tu celular.",
    category: "ropa",
    art: "shorts",
    hueShift: 0,
    price: 89900,
    badges: ["new"],
    sizes: APPAREL_SIZES,
    colors: [
      { name: "Noche", swatch: "#1b2040" },
      { name: "Fuego", swatch: "#ff6a2b" },
    ],
    pairsWith: ["aero-wing-tee", "volt-compress", "seraph-run-x"],
    keywords: ["short", "shorts", "pantaloneta", "pantalon", "ropa", "bermuda"],
  },
  {
    id: "halo-cap",
    name: "Halo Cap",
    tagline: "Gorra perforada con visera curva",
    description:
      "Paneles con micro perforaciones para que respire y banda interior que absorbe el sudor. Ajuste trasero.",
    category: "accesorios",
    art: "cap",
    hueShift: 0,
    price: 69900,
    badges: [],
    sizes: ONE_SIZE,
    colors: [
      { name: "Noche", swatch: "#1b2040" },
      { name: "Volt", swatch: "#c8ff2e" },
    ],
    pairsWith: ["aero-wing-tee", "hydra-glow"],
    keywords: ["gorra", "cachucha", "sol", "accesorio", "accesorios"],
  },
  {
    id: "hydra-glow",
    name: "Hydra Glow 750 ml",
    tagline: "Botella térmica que brilla en la oscuridad",
    description:
      "Acero de doble pared: 12 horas frío. Boquilla deportiva de un clic y acabado que refleja la luz de noche.",
    category: "accesorios",
    art: "bottle",
    hueShift: 0,
    price: 59900,
    badges: [],
    sizes: ONE_SIZE,
    colors: [
      { name: "Cian", swatch: "#38e1ff" },
      { name: "Volt", swatch: "#c8ff2e" },
    ],
    pairsWith: ["titan-grip", "halo-cap"],
    keywords: ["botella", "agua", "termo", "hidratacion", "hidratación", "accesorio", "accesorios"],
  },
  {
    id: "titan-grip",
    name: "Titan Grip 5 kg (par)",
    tagline: "Mancuernas con agarre antideslizante",
    description:
      "Recubrimiento suave que no maltrata el piso y forma hexagonal que no rueda. El par que arma tu gym en casa.",
    category: "equipo",
    art: "dumbbell",
    hueShift: 0,
    price: 149900,
    badges: [],
    sizes: ONE_SIZE,
    colors: [{ name: "Grafito", swatch: "#3a4064" }],
    pairsWith: ["halo-trainer", "hydra-glow", "pulse-band"],
    keywords: ["mancuerna", "mancuernas", "pesas", "gym", "gimnasio", "fuerza", "casa", "equipo"],
  },
  {
    id: "strike-pro",
    name: "Balón Strike Pro",
    tagline: "Balón de fútbol n.º 5 termosellado",
    description:
      "Paneles termosellados que mantienen la forma y un vuelo estable. Listo para césped natural o sintético.",
    category: "equipo",
    art: "ball",
    hueShift: 0,
    price: 119900,
    badges: ["new"],
    sizes: ONE_SIZE,
    colors: [{ name: "Blanco / Volt", swatch: "#f2f7ff" }],
    pairsWith: ["sprint-flow-short", "volt-compress"],
    keywords: ["balon", "balón", "futbol", "fútbol", "pelota", "equipo"],
  },
  {
    id: "pack-campeon",
    name: "Pack Campeón",
    tagline: "Camiseta + short + gorra con 30 % de ahorro",
    description:
      "El outfit completo en un solo paso: Aero Wing Tee, Sprint Flow Short y Halo Cap. Elige tu talla de ropa.",
    category: "ropa",
    art: "medal",
    hueShift: 0,
    price: 179900,
    compareAt: 259700,
    badges: ["discount", "bestseller"],
    sizes: APPAREL_SIZES,
    colors: [
      { name: "Volt", swatch: "#c8ff2e" },
      { name: "Noche", swatch: "#1b2040" },
    ],
    pairsWith: ["seraph-run-x", "hydra-glow"],
    keywords: ["pack", "combo", "outfit", "conjunto", "oferta", "ofertas", "kit", "regalo"],
  },
  {
    id: "pulse-band",
    name: "Pulse Band S2",
    tagline: "Banda fitness con pulso y GPS",
    description:
      "Mide ritmo cardíaco, sueño y distancia. Siete días de batería y resistencia al agua para nadar con ella.",
    category: "accesorios",
    art: "watch",
    hueShift: 0,
    price: 249900,
    badges: ["last-units"],
    sizes: ONE_SIZE,
    colors: [
      { name: "Noche", swatch: "#1b2040" },
      { name: "Fuego", swatch: "#ff6a2b" },
    ],
    pairsWith: ["seraph-run-x", "hydra-glow"],
    keywords: ["reloj", "banda", "smartwatch", "pulso", "fitness", "gps", "accesorio", "accesorios"],
  },
  {
    id: "volt-compress",
    name: "Medias Volt Compress",
    tagline: "Compresión que activa tus piernas",
    description:
      "Compresión gradual para retrasar la fatiga y talón acolchado. Vienen tres pares por paquete.",
    category: "accesorios",
    art: "bolt",
    hueShift: 0,
    price: 34900,
    badges: [],
    sizes: ["S/M", "L/XL"],
    colors: [
      { name: "Volt", swatch: "#c8ff2e" },
      { name: "Blanco halo", swatch: "#f2f7ff" },
    ],
    pairsWith: ["seraph-run-x", "sprint-flow-short"],
    keywords: ["medias", "calcetines", "compresion", "compresión", "accesorio", "accesorios"],
  },
];

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export function getProduct(id: string): Product | undefined {
  return BY_ID.get(id);
}

export function getProducts(ids: readonly string[]): Product[] {
  return ids.flatMap((id) => {
    const product = BY_ID.get(id);
    return product ? [product] : [];
  });
}

/** Porcentaje de descuento redondeado, o 0 si el producto no está rebajado. */
export function discountPercent(product: Product): number {
  if (!product.compareAt || product.compareAt <= product.price) return 0;
  return Math.round((1 - product.price / product.compareAt) * 100);
}

/** Formatea pesos colombianos sin depender de Intl (mismo resultado en servidor y navegador). */
export function formatPrice(value: number): string {
  const rounded = Math.round(value);
  return `$${String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export const BADGE_LABEL: Record<BadgeKind, string> = {
  bestseller: "Más vendido",
  "last-units": "Últimas unidades",
  discount: "Oferta",
  new: "Nuevo",
};
