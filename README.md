# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS


## Angel Sport · Conectar el coach a OpenRouter

El chat usa hoy respuestas simuladas (`src/lib/chatService.ts`, modo `mock`). Para usar un modelo real:

| Variable | Dónde | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `OPENROUTER_API_KEY` | Secreto del servidor | Sí | Clave de OpenRouter. Nunca en el código ni con prefijo `VITE_`. |
| `OPENROUTER_MODEL` | Secreto del servidor | No | Modelo a usar. Por defecto `openai/gpt-4o-mini`. |
| `OPENROUTER_SITE_URL` | Secreto del servidor | No | URL del sitio, se envía como `HTTP-Referer`. |
| `VITE_CHAT_MODE` | Variable de build | Sí (`live`) | `mock` (por defecto) o `live` para llamar al backend. |

La llamada vive en `src/lib/chat.functions.ts` (función de servidor `askCoach`); la interfaz solo conoce `sendMessage(messages)`.
