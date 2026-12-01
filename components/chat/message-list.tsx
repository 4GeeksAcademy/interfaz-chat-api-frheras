import type { ChatMessage } from './data'
import { ErrorMessage } from './error-message'
import { MessageBubble } from './message-bubble'
import { ThinkingIndicator } from './thinking-indicator'

type MessageListProps = {
  messages: ChatMessage[]
  isLoading: boolean
  error: string | null
  onRetry: () => void
}

export function MessageList({ messages, isLoading, error, onRetry }: MessageListProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
      <ol
        aria-label="Historial de mensajes"
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6"
      >
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isLoading && <ThinkingIndicator />}
        {error && <ErrorMessage message={error} onRetry={onRetry} />}
      </ol>
    </div>
  )
}