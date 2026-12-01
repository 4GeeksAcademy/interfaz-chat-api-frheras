"use client";

import { useState } from "react";
import { GROQ_API_URL, GROQ_MODEL } from "@/lib/config";
import { ChatHeader } from "./chat-header";
import { Composer } from "./composer";
import type { ChatMessage } from "./data";
import { MessageList } from "./message-list";
import { UsagePanel } from "./usage-panel";

function currentTime() {
  return new Date().toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  async function handleSend() {
    const text = input.trim();
    if (!text) return;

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

    const response = await fetch(GROQ_API_URL, {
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

    // Provisional: los errores se tratan bien en la Fase 6
    if (!response.ok) {
      console.error("Error de la API:", response.status);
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
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <UsagePanel />
        <main className="flex min-h-0 flex-1 flex-col lg:order-1">
          <ChatHeader />
          <MessageList messages={messages} />
          <Composer value={input} onChange={setInput} onSend={handleSend} />
        </main>
      </div>
    </div>
  );
}