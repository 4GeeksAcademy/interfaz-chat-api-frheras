import { cn } from '@/lib/utils'
import { ArgosAvatar } from './argos-avatar'
import type { ChatMessage } from './data'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'

  return (
    <li className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      {!isUser && <ArgosAvatar />}
      <div
        className={cn(
          'flex max-w-[85%] flex-col gap-1 sm:max-w-[75%]',
          isUser && 'items-end',
        )}
      >
        <span className="text-xs text-muted-foreground">
          {isUser ? 'Tú' : 'Argos'} · {message.time}
        </span>
        <p
          className={cn(
            'whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed text-pretty',
            'rounded-2xl px-4 py-2.5 text-sm leading-relaxed text-pretty',
            isUser
              ? 'rounded-tr-sm bg-primary text-primary-foreground'
              : 'rounded-tl-sm border border-border bg-card text-card-foreground',
          )}
        >
          {message.content}
        </p>
      </div>
    </li>
  )
}
