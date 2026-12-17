/**
 * Función de backend para el coach de Angel Sport (OpenRouter).
 *
 * Se ejecuta SOLO en el servidor: la API key nunca llega al navegador.
 * Variables de entorno (ver README, sección "Conectar OpenRouter"):
 *   - OPENROUTER_API_KEY  (secreto, obligatorio para el modo real)
 *   - OPENROUTER_MODEL    (opcional, por defecto "openai/gpt-4o-mini")
 *   - OPENROUTER_SITE_URL (opcional, cabecera HTTP-Referer recomendada por OpenRouter)
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { COACH_SYSTEM_PROMPT } from "./coachPrompt";

const DEFAULT_MODEL = "openai/gpt-4o-mini";

const inputSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      }),
    )
    .min(1)
    .max(30),
});

export type CoachCompletion =
  | { ok: true; text: string }
  | { ok: false; reason: "not_configured" | "provider_error" };

export const askCoach = createServerFn({ method: "POST" })
  .inputValidator((data) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<CoachCompletion> => {
    const apiKey = process.env["OPENROUTER_API_KEY"];
    if (!apiKey) return { ok: false, reason: "not_configured" };

    const model = process.env["OPENROUTER_MODEL"] ?? DEFAULT_MODEL;
    const siteUrl = process.env["OPENROUTER_SITE_URL"];

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "Angel Sport",
          ...(siteUrl ? { "HTTP-Referer": siteUrl } : {}),
        },
        body: JSON.stringify({
          model,
          max_tokens: 400,
          temperature: 0.7,
          messages: [{ role: "system", content: COACH_SYSTEM_PROMPT }, ...data.messages],
        }),
      });

      if (!response.ok) {
        // El detalle del proveedor se queda en el servidor.
        console.error("OpenRouter respondió", response.status, await response.text());
        return { ok: false, reason: "provider_error" };
      }

      const json = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = json.choices?.[0]?.message?.content?.trim();
      if (!text) return { ok: false, reason: "provider_error" };
      return { ok: true, text };
    } catch (error) {
      console.error("Fallo al llamar a OpenRouter", error);
      return { ok: false, reason: "provider_error" };
    }
  });
