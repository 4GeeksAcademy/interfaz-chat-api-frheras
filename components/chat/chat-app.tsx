"use client";

import { useEffect, useRef, useState } from "react";
import { GROQ_API_URL, GROQ_MODEL, STORAGE_KEY } from "@/lib/config";
import { ChatHeader } from "./chat-header";
import { Composer } from "./composer";
import type { ChatMessage } from "./data";
import { MessageList } from "./message-list";
import { UsagePanel } from "./usage-panel";

const ERROR_INVALID_KEY =
  "La clave de acceso al servicio no es válida. Revisa la configuración e inténtalo de nuevo.";
const ERROR_TOO_MANY_REQUESTS =
  "Se han enviado demasiadas peticiones seguidas. Espera unos segundos e inténtalo de nuevo.";
const ERROR_SERVER =
  "El servicio no está disponible en este momento. Inténtalo de nuevo en unos minutos.";
const ERROR_NETWORK =
  "No se pudo conectar con el servicio. Comprueba tu conexión a internet e inténtalo de nuevo.";
const ERROR_OTHER = "Ha ocurrido un error inesperado. Inténtalo de nuevo.";

function messageForStatus(status: number): string {
  if (status === 401) return ERROR_INVALID_KEY;
  if (status === 429) return ERROR_TOO_MANY_REQUESTS;
  if (status >= 500) return ERROR_SERVER;
  return ERROR_OTHER;
}

function currentTime() {
  return new Date().toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

type StoredSession = {
  messages: ChatMessage[];
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  responseTime: number | null;
  usageIncomplete: boolean;
};

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isValidMessage(m: unknown): m is ChatMessage {
  if (!m || typeof m !== "object") return false;
  const msg = m as Record<string, unknown>;
  return (
    typeof msg.id === "string" &&
    (msg.role === "user" || msg.role === "assistant") &&
    typeof msg.content === "string" &&
    typeof msg.time === "string"
  );
}

// Devuelve la sesión si el formato es el esperado; si no, null (se arranca vacío)
function parseSession(raw: string): StoredSession | null {
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    if (!Array.isArray(data.messages) || !data.messages.every(isValidMessage)) {
      return null;
    }
    if (
      !isNumber(data.promptTokens) ||
      !isNumber(data.completionTokens) ||
      !isNumber(data.totalTokens)
    ) {
      return null;
    }
    if (data.responseTime !== null && !isNumber(data.responseTime)) return null;
    if (typeof data.usageIncomplete !== "boolean") return null;
    return data as StoredSession;
  } catch {
    return null;
  }
}

export function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [promptTokens, setPromptTokens] = useState(0);
  const [completionTokens, setCompletionTokens] = useState(0);
  const [totalTokens, setTotalTokens] = useState(0);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [usageIncomplete, setUsageIncomplete] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const sendingRef = useRef(false);

  // 1) CARGAR al montar (siempre antes de guardar)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const session = parseSession(raw);
        if (session) {
          setMessages(session.messages);
          setPromptTokens(session.promptTokens);
          setCompletionTokens(session.completionTokens);
          setTotalTokens(session.totalTokens);
          setResponseTime(session.responseTime);
          setUsageIncomplete(session.usageIncomplete);
        }
      }
    } catch {
      // Almacenamiento no disponible: se arranca vacío
    }
    setHydrated(true);
  }, []);

  // 2) GUARDAR cuando cambia algo, pero solo después de haber cargado
  useEffect(() => {
    if (!hydrated) return;

    const isEmpty =
      messages.length === 0 &&
      promptTokens === 0 &&
      completionTokens === 0 &&
      totalTokens === 0 &&
      responseTime === null &&
      !usageIncomplete;

    try {
      if (isEmpty) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        const session: StoredSession = {
          messages,
          promptTokens,
          completionTokens,
          totalTokens,
          responseTime,
          usageIncomplete,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      }
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [
    hydrated,
    messages,
    promptTokens,
    completionTokens,
    totalTokens,
    responseTime,
    usageIncomplete,
  ]);

  async function requestReply(history: ChatMessage[]) {
    if (sendingRef.current) return;
    sendingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      let response: Response;
      try {
        response = await fetch(GROQ_API_URL, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: GROQ_MODEL,
            messages: history.map(({ role, content }) => ({ role, content })),
          }),
        });
      } catch {
        // fetch lanza una excepción cuando no hay conexión
        setError(ERROR_NETWORK);
        return;
      }

      if (!response.ok) {
        setError(messageForStatus(response.status));
        return;
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.choices[0].message.content,
        time: currentTime(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Acumular tokens (sumar, no reemplazar) solo si el campo es numérico
      const usage = data.usage;
      let incomplete = false;

      if (typeof usage?.prompt_tokens === "number") {
        setPromptTokens((prev) => prev + usage.prompt_tokens);
      } else {
        incomplete = true;
      }
      if (typeof usage?.completion_tokens === "number") {
        setCompletionTokens((prev) => prev + usage.completion_tokens);
      } else {
        incomplete = true;
      }
      if (typeof usage?.total_tokens === "number") {
        setTotalTokens((prev) => prev + usage.total_tokens);
      } else {
        incomplete = true;
      }
      if (typeof usage?.total_time === "number") {
        setResponseTime(usage.total_time);
      } else {
        setResponseTime(null);
        incomplete = true;
      }

      if (incomplete) setUsageIncomplete(true);
    } catch {
      // Respuesta con formato inesperado
      setError(ERROR_OTHER);
    } finally {
      sendingRef.current = false;
      setIsLoading(false);
    }
  }

  function handleSend() {
    const text = input.trim();
    if (!text) return;
    if (sendingRef.current) return; // ignora envíos mientras se espera

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      time: currentTime(),
    };

    // Historial completo: todos los turnos anteriores + el nuevo
    const history = [...messages, userMessage];
    setMessages(history);
    setInput("");
    requestReply(history);
  }

  function handleRetry() {
    // Reenvía el historial actual, sin duplicar el mensaje del usuario
    requestReply(messages);
  }

  function handleClear() {
    if (sendingRef.current) return;
    setMessages([]);
    setInput("");
    setError(null);
    setPromptTokens(0);
    setCompletionTokens(0);
    setTotalTokens(0);
    setResponseTime(null);
    setUsageIncomplete(false);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      setStorageError(true);
    }
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <UsagePanel
          promptTokens={promptTokens}
          completionTokens={completionTokens}
          totalTokens={totalTokens}
          responseTime={responseTime}
          usageIncomplete={usageIncomplete}
        />
        <main className="flex min-h-0 flex-1 flex-col lg:order-1">
          <ChatHeader onClear={handleClear} disabled={isLoading} />
          {storageError && (
            <p
              role="status"
              className="border-b border-border bg-muted/40 px-4 py-2 text-xs leading-relaxed text-muted-foreground sm:px-6"
            >
              No se pudo guardar la conversación en este navegador. Si recargas
              la página, podrías perderla.
            </p>
          )}
          <MessageList
            messages={messages}
            isLoading={isLoading}
            error={error}
            onRetry={handleRetry}
          />
          <Composer
            value={input}
            onChange={setInput}
            onSend={handleSend}
            disabled={isLoading}
          />
        </main>
      </div>
    </div>
  );
}