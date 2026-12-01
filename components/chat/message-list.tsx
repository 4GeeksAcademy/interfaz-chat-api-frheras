import type { ChatMessage } from './data'
import { MessageBubble } from './message-bubble'

export function MessageList({ messages }: { messages: ChatMessage[] }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
      <ol
        aria-label="Historial de mensajes"
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6"
      >
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
      </ol>
    </div>
  )
}