import { conversation, pendingUserMessage, type ChatViewState } from './data'
import { ErrorMessage } from './error-message'
import { MessageBubble } from './message-bubble'
import { ThinkingIndicator } from './thinking-indicator'

export function MessageList({ state }: { state: ChatViewState }) {
  const showPending = state !== 'datos'

  return (
    <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
      <ol
        aria-label="Historial de mensajes"
        className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6"
      >
        {conversation.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {showPending && <MessageBubble message={pendingUserMessage} />}
        {state === 'cargando' && <ThinkingIndicator />}
        {state === 'error' && <ErrorMessage />}
      </ol>
    </div>
  )
}
