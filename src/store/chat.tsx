/**
 * Estado del chat: historial, estados de carga, streaming simulado y errores.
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

import {
  ChatServiceError,
  WELCOME_REPLY,
  sendMessage,
  type ChatReply,
  type ChatRole,
} from "@/lib/chatService";

import { useShop } from "./shop";

export type BotState = "idle" | "listening" | "thinking" | "speaking";

export interface UiMessage {
  id: string;
  role: ChatRole;
  text: string;
  productIds: string[];
  chips: string[];
  status: "streaming" | "done" | "error";
  /** Texto del usuario que se reintenta cuando el mensaje es un error. */
  retryText?: string;
}

interface ChatContextValue {
  open: boolean;
  /** Abre el chat; si se pasa un texto, lo envía como mensaje del usuario. */
  openChat: (prompt?: string) => void;
  closeChat: () => void;
  messages: UiMessage[];
  botState: BotState;
  busy: boolean;
  send: (text: string) => void;
  retry: (messageId: string) => void;
  setUserTyping: (typing: boolean) => void;
  /** Mensajes del coach sin leer mientras el chat está cerrado. */
  unread: number;
}

const ChatContext = createContext<ChatContextValue | null>(null);

const STREAM_INTERVAL_MS = 34;

export function ChatProvider({ children }: { children: ReactNode }) {
  const { play, triggerWings } = useShop();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [botState, setBotState] = useState<BotState>("idle");
  const [unread, setUnread] = useState(0);

  const messagesRef = useRef<UiMessage[]>([]);
  const openRef = useRef(false);
  const idRef = useRef(0);
  const requestRef = useRef(0);
  const streamRef = useRef<{ timer: number; finish: () => void } | null>(null);
  const typingRef = useRef(false);

  const commit = useCallback((next: UiMessage[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const nextId = () => {
    idRef.current += 1;
    return `m${idRef.current}`;
  };

  const settle = useCallback(() => {
    setBotState(typingRef.current ? "listening" : "idle");
  }, []);

  /** Termina de golpe el streaming en curso (si lo hay). */
  const flushStream = useCallback(() => {
    streamRef.current?.finish();
  }, []);

  /** Muestra la respuesta del coach palabra a palabra. */
  const deliver = useCallback(
    (reply: ChatReply, instant = false) => {
      const id = nextId();
      const done: UiMessage = {
        id,
        role: "assistant",
        text: reply.text,
        productIds: reply.productIds,
        chips: reply.chips,
        status: "done",
      };
      const finishEffects = () => {
        play("receive");
        if (!openRef.current) setUnread((n) => n + 1);
        if (reply.effect === "wings") triggerWings();
        settle();
      };

      const reduce =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (instant || reduce) {
        commit([...messagesRef.current, done]);
        finishEffects();
        return;
      }

      const tokens = reply.text.split(/(\s+)/);
      let index = 0;
      commit([
        ...messagesRef.current,
        { ...done, text: "", productIds: [], chips: [], status: "streaming" },
      ]);
      setBotState("speaking");

      const finish = () => {
        if (streamRef.current) window.clearInterval(streamRef.current.timer);
        streamRef.current = null;
        commit(messagesRef.current.map((m) => (m.id === id ? done : m)));
        finishEffects();
      };

      const timer = window.setInterval(() => {
        index += 2; // palabra + espacio
        if (index >= tokens.length) {
          finish();
          return;
        }
        const partial = tokens.slice(0, index).join("");
        commit(messagesRef.current.map((m) => (m.id === id ? { ...m, text: partial } : m)));
      }, STREAM_INTERVAL_MS);

      streamRef.current = { timer, finish };
    },
    [commit, play, settle, triggerWings],
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim().slice(0, 500);
      if (!text) return;
      flushStream();

      const userMessage: UiMessage = {
        id: nextId(),
        role: "user",
        text,
        productIds: [],
        chips: [],
        status: "done",
      };
      // Los errores anteriores no forman parte del historial que se envía.
      const history = [...messagesRef.current.filter((m) => m.status !== "error"), userMessage];
      commit(history);
      play("send");
      setBotState("thinking");

      requestRef.current += 1;
      const requestId = requestRef.current;

      sendMessage(history.map((m) => ({ role: m.role, content: m.text })))
        .then((reply) => {
          if (requestId !== requestRef.current) return;
          deliver(reply);
        })
        .catch((error: unknown) => {
          if (requestId !== requestRef.current) return;
          const friendly =
            error instanceof ChatServiceError
              ? error.friendly
              : "Algo salió mal de mi lado 😅. ¿Lo intentamos de nuevo?";
          commit([
            ...messagesRef.current,
            {
              id: nextId(),
              role: "assistant",
              text: friendly,
              productIds: [],
              chips: [],
              status: "error",
              retryText: text,
            },
          ]);
          settle();
        });
    },
    [commit, deliver, flushStream, play, settle],
  );

  const retry = useCallback(
    (messageId: string) => {
      const failed = messagesRef.current.find((m) => m.id === messageId);
      if (!failed?.retryText) return;
      const text = failed.retryText;
      // Quita el aviso de error y el mensaje original para reenviarlo limpio.
      const without = messagesRef.current.filter((m) => m.id !== messageId);
      let lastUserIndex = -1;
      without.forEach((m, i) => {
        if (m.role === "user" && m.text === text) lastUserIndex = i;
      });
      commit(without.filter((_, i) => i !== lastUserIndex));
      send(text);
    },
    [commit, send],
  );

  const openChat = useCallback(
    (prompt?: string) => {
      openRef.current = true;
      setOpen(true);
      setUnread(0);
      play("pop");
      if (messagesRef.current.length === 0) {
        // Con un mensaje inicial, la bienvenida aparece completa para no competir con él.
        deliver(WELCOME_REPLY, Boolean(prompt));
      }
      if (prompt) send(prompt);
    },
    [deliver, play, send],
  );

  const closeChat = useCallback(() => {
    openRef.current = false;
    setOpen(false);
  }, []);

  const setUserTyping = useCallback((typing: boolean) => {
    typingRef.current = typing;
    setBotState((state) => {
      if (state === "thinking" || state === "speaking") return state;
      return typing ? "listening" : "idle";
    });
  }, []);

  useEffect(
    () => () => {
      if (streamRef.current) window.clearInterval(streamRef.current.timer);
    },
    [],
  );

  const busy = botState === "thinking" || botState === "speaking";

  const value = useMemo<ChatContextValue>(
    () => ({
      open,
      openChat,
      closeChat,
      messages,
      botState,
      busy,
      send,
      retry,
      setUserTyping,
      unread,
    }),
    [open, openChat, closeChat, messages, botState, busy, send, retry, setUserTyping, unread],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat debe usarse dentro de <ChatProvider>");
  return ctx;
}
