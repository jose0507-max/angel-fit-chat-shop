/**
 * Capa de servicio del chat de Angel Sport.
 *
 * `sendMessage(messages)` es el único punto de entrada que usa la interfaz.
 *  - Modo "mock" (por defecto): respuestas simuladas, sin red.
 *  - Modo "live": llama a la función de backend `askCoach` (OpenRouter).
 *    Actívalo con VITE_CHAT_MODE=live y el secreto OPENROUTER_API_KEY en el servidor.
 *
 * La API key jamás se lee ni se guarda en el navegador.
 */
import { askCoach } from "./chat.functions";
import { PRODUCTS, discountPercent, formatPrice, type Product } from "./products";

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatReply {
  text: string;
  /** Productos que el chat muestra como tarjetas. */
  productIds: string[];
  /** Respuestas rápidas sugeridas. */
  chips: string[];
  /** Efecto especial que la interfaz puede disparar. */
  effect?: "wings";
}

export class ChatServiceError extends Error {
  constructor(
    message: string,
    readonly friendly: string,
  ) {
    super(message);
    this.name = "ChatServiceError";
  }
}

export const CHAT_MODE: "mock" | "live" =
  import.meta.env["VITE_CHAT_MODE"] === "live" ? "live" : "mock";

export const WELCOME_REPLY: ChatReply = {
  text: "¡Hola, campeón! 💪 ¿Buscas rendir más o verte increíble entrenando?",
  productIds: [],
  chips: ["Quiero rendir más", "Quiero verme increíble", "Ver ofertas 🔥", "Recomiéndame un outfit"],
};

const DEFAULT_CHIPS = ["Ver ofertas 🔥", "Calzado 👟", "Recomiéndame un outfit", "¿Cómo es el envío?"];

/** Quita tildes y pasa a minúsculas para comparar texto libre. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function has(text: string, ...words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

function ids(products: Product[], limit = 4): string[] {
  return products.slice(0, limit).map((p) => p.id);
}

/** Productos cuyo nombre o palabras clave aparecen en el texto. */
export function matchProducts(rawText: string): Product[] {
  const text = normalize(rawText);
  return PRODUCTS.filter(
    (p) =>
      text.includes(normalize(p.name)) ||
      p.keywords.some((k) => new RegExp(`\\b${normalize(k)}\\b`).test(text)),
  );
}

/** Respuesta simulada del coach según la intención del último mensaje. */
export function mockReply(messages: readonly ChatMessage[]): ChatReply {
  const last = [...messages].reverse().find((m) => m.role === "user");
  const text = normalize(last?.content ?? "");

  if (/\bangel\b/.test(text)) {
    return {
      text: "✨ ¡Despertaste las alas de Angel Sport! Hoy entrenas con poder celestial. ¿Te muestro lo más buscado de la colección?",
      productIds: ["seraph-run-x", "pack-campeon", "aero-wing-tee"],
      chips: ["Ver ofertas 🔥", "Recomiéndame un outfit"],
      effect: "wings",
    };
  }

  const order = /\bas-?\s?(\d{4,8})\b/.exec(text);
  if (order) {
    return {
      text: `Recibí el número AS-${order[1]}. El seguimiento real se activará cuando la tienda conecte su sistema de pedidos; por ahora esto es una demostración. ¿Te ayudo a elegir algo mientras tanto?`,
      productIds: [],
      chips: ["Ver ofertas 🔥", "Recomiéndame un outfit"],
    };
  }

  if (has(text, "pedido", "seguimiento", "rastrear", "rastreo", "guia", "donde esta mi")) {
    return {
      text: "🚚 ¡Claro! Escríbeme tu número de pedido (tiene el formato AS-12345) y reviso por dónde va.",
      productIds: [],
      chips: ["AS-48213", "¿Cómo es el envío?"],
    };
  }

  if (has(text, "finalizar", "pagar", "checkout", "comprar ya", "terminar compra")) {
    return {
      text: "¡Vas con todo! 🙌 Tu carrito queda guardado. El pago en línea todavía no está activo en esta versión, así que por ahora no se te cobrará nada. ¿Quieres sumar algo para completar el outfit?",
      productIds: ["volt-compress", "hydra-glow", "halo-cap"],
      chips: ["Completa mi outfit", "Ver ofertas 🔥"],
    };
  }

  if (has(text, "oferta", "descuento", "promo", "rebaja", "barato", "economico")) {
    const deals = PRODUCTS.filter((p) => discountPercent(p) > 0).sort(
      (a, b) => discountPercent(b) - discountPercent(a),
    );
    return {
      text: "🔥 Estas son las ofertas que más vuelan hoy. Aprovéchalas antes de que termine la cuenta regresiva:",
      productIds: ids(deals),
      chips: ["Calzado 👟", "Ropa 👕", "Recomiéndame un outfit"],
    };
  }

  if (has(text, "outfit", "conjunto", "combina", "completa", "look", "recomiend")) {
    return {
      text: "🎯 Este es mi outfit ganador: ligero, transpirable y con mucho estilo. Con el Pack Campeón te ahorras un 30 % frente a comprarlo por separado.",
      productIds: ["pack-campeon", "seraph-run-x", "volt-compress", "hydra-glow"],
      chips: ["Prefiero para gimnasio", "Prefiero para correr", "Ver ofertas 🔥"],
    };
  }

  if (has(text, "rendir", "rendimiento", "correr", "running", "maraton", "trotar", "velocidad")) {
    return {
      text: "⚡ Para rendir más necesitas pies ligeros y piernas activas. Esto es lo que usan nuestros corredores:",
      productIds: ["seraph-run-x", "volt-compress", "pulse-band", "sprint-flow-short"],
      chips: ["¿Qué talla elijo?", "Recomiéndame un outfit", "Ver ofertas 🔥"],
    };
  }

  if (has(text, "gym", "gimnasio", "pesas", "fuerza", "crossfit", "casa")) {
    return {
      text: "🏋️ Para el gimnasio lo primero es una base estable. Mira esta selección para levantar con seguridad:",
      productIds: ["halo-trainer", "titan-grip", "aero-wing-tee", "hydra-glow"],
      chips: ["¿Qué talla elijo?", "Recomiéndame un outfit"],
    };
  }

  if (has(text, "verme", "lucir", "estilo", "increible", "moda", "bonit", "guap")) {
    return {
      text: "😎 Rendir bien y verte mejor: estas prendas se llevan todas las miradas en el parque y en el gym.",
      productIds: ["aero-wing-tee", "sprint-flow-short", "halo-cap", "pack-campeon"],
      chips: ["Recomiéndame un outfit", "Ver ofertas 🔥", "Calzado 👟"],
    };
  }

  if (has(text, "calzado", "tenis", "zapat")) {
    return {
      text: "👟 Tenemos dos estrellas: Seraph Run X para correr y Halo Trainer para el gimnasio. ¿Cuál va más contigo?",
      productIds: ["seraph-run-x", "halo-trainer", "volt-compress"],
      chips: ["¿Qué talla elijo?", "Prefiero para correr", "Prefiero para gimnasio"],
    };
  }

  if (has(text, "ropa", "camiseta", "short", "pantaloneta", "prenda")) {
    return {
      text: "👕 Ropa que respira contigo. Estas son las prendas favoritas de la nueva colección:",
      productIds: ["aero-wing-tee", "sprint-flow-short", "pack-campeon", "halo-cap"],
      chips: ["¿Qué talla elijo?", "Recomiéndame un outfit"],
    };
  }

  if (has(text, "talla", "medida", "me queda", "size")) {
    return {
      text: "📏 Regla rápida: en ropa, si estás entre dos tallas elige la mayor para un ajuste relajado y la menor para un ajuste atlético. En tenis, pide tu talla habitual. Dime tu estatura y qué prenda te interesa y te afino la recomendación.",
      productIds: [],
      chips: ["Calzado 👟", "Ropa 👕"],
    };
  }

  if (has(text, "envio", "entrega", "domicilio", "llega", "despacho")) {
    return {
      text: "🚚 El envío es gratis desde $250.000; por debajo de ese valor cuesta $12.900. En tu carrito verás cuánto te falta para desbloquearlo.",
      productIds: [],
      chips: ["Ver ofertas 🔥", "Recomiéndame un outfit"],
    };
  }

  if (has(text, "pago", "tarjeta", "pse", "nequi", "efectivo", "contraentrega")) {
    return {
      text: "💳 El pago en línea aún no está activo en esta versión de la tienda, así que todavía no puedo confirmarte los medios de pago. Sí puedo dejarte el carrito listo. ¿Seguimos?",
      productIds: [],
      chips: ["Ver ofertas 🔥", "Recomiéndame un outfit"],
    };
  }

  if (has(text, "cambio", "devolucion", "devolver", "garantia")) {
    return {
      text: "🔄 Todavía no tengo cargada la política de cambios y devoluciones de la tienda, así que prefiero no inventarla. ¿Te ayudo a elegir la talla correcta para acertar a la primera?",
      productIds: [],
      chips: ["¿Qué talla elijo?", "Ver ofertas 🔥"],
    };
  }

  if (has(text, "gracias", "genial", "perfecto", "listo")) {
    return {
      text: "¡Con gusto, crack! 🙌 Aquí estaré cuando quieras sumar algo más a tu outfit.",
      productIds: [],
      chips: DEFAULT_CHIPS,
    };
  }

  if (has(text, "hola", "buenas", "hey", "saludos", "que tal")) {
    return {
      text: "¡Hola! 👋 Soy tu coach de moda deportiva. Cuéntame qué deporte practicas y armo algo a tu medida.",
      productIds: [],
      chips: ["Corro 🏃", "Voy al gimnasio 🏋️", "Juego fútbol ⚽", "Ver ofertas 🔥"],
    };
  }

  const matched = matchProducts(text);
  if (matched.length > 0) {
    const first = matched[0];
    return {
      text:
        matched.length === 1 && first
          ? `¡Buen ojo! ${first.name}: ${first.tagline.toLowerCase()}. Hoy está en ${formatPrice(first.price)}.`
          : "¡Buen ojo! Esto es lo que tengo para ti:",
      productIds: ids(matched),
      chips: ["Completa mi outfit", "¿Qué talla elijo?", "Ver ofertas 🔥"],
    };
  }

  return {
    text: "Te entiendo 😉. Para acertar con la recomendación, cuéntame: ¿entrenas más corriendo, en el gimnasio o con balón? Mientras, mira lo más vendido:",
    productIds: ["seraph-run-x", "pack-campeon", "aero-wing-tee"],
    chips: DEFAULT_CHIPS,
  };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Envía el historial al coach y devuelve su respuesta.
 * Lanza `ChatServiceError` (con un texto amable en `friendly`) si algo falla.
 */
export async function sendMessage(messages: readonly ChatMessage[]): Promise<ChatReply> {
  if (messages.length === 0) {
    throw new ChatServiceError("empty history", "Escríbeme algo y empezamos 💬");
  }

  if (CHAT_MODE === "mock") {
    // Simula la latencia de un modelo real.
    await wait(650 + Math.random() * 700);
    return mockReply(messages);
  }

  let result;
  try {
    result = await askCoach({
      data: { messages: messages.slice(-30).map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })) },
    });
  } catch (error) {
    throw new ChatServiceError(
      error instanceof Error ? error.message : "network error",
      "Se me cortó la conexión un segundo 😅. ¿Lo intentamos de nuevo?",
    );
  }

  if (!result.ok) {
    throw new ChatServiceError(
      result.reason,
      result.reason === "not_configured"
        ? "El coach todavía no está conectado. Vuelve a intentarlo en un rato 🙏"
        : "Tuve un tropiezo al pensar la respuesta 😅. ¿Lo intentamos de nuevo?",
    );
  }

  // Las tarjetas y sugerencias se derivan del catálogo local, no del texto libre del modelo.
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const mentioned = matchProducts(`${result.text} ${lastUser?.content ?? ""}`);
  return { text: result.text, productIds: ids(mentioned), chips: DEFAULT_CHIPS };
}
