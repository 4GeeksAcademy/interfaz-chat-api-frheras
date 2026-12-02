import Markdown from 'react-markdown'
import { cn } from '@/lib/utils'
import { ArgosAvatar } from './argos-avatar'
import type { ChatMessage } from './data'

const bubbleBase =
  'rounded-2xl px-4 py-2.5 text-sm leading-relaxed text-pretty break-words'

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
        {isUser ? (
          <p
            className={cn(
              bubbleBase,
              'whitespace-pre-wrap rounded-tr-sm bg-primary text-primary-foreground',
            )}
          >
            {message.content}
          </p>
        ) : (
          <div
            className={cn(
              bubbleBase,
              'flex flex-col gap-2 rounded-tl-sm border border-border bg-card text-card-foreground',
            )}
          >
            <Markdown
              components={{
                h1: ({ node, ...props }) => (
                  <h1 className="text-base font-semibold" {...props} />
                ),
                h2: ({ node, ...props }) => (
                  <h2 className="text-base font-semibold" {...props} />
                ),
                h3: ({ node, ...props }) => (
                  <h3 className="text-sm font-semibold" {...props} />
                ),
                h4: ({ node, ...props }) => (
                  <h4 className="text-sm font-semibold" {...props} />
                ),
                p: ({ node, ...props }) => <p {...props} />,
                strong: ({ node, ...props }) => (
                  <strong className="font-semibold" {...props} />
                ),
                em: ({ node, ...props }) => <em className="italic" {...props} />,
                ul: ({ node, ...props }) => (
                  <ul className="list-disc space-y-1 pl-5" {...props} />
                ),
                ol: ({ node, ...props }) => (
                  <ol className="list-decimal space-y-1 pl-5" {...props} />
                ),
                li: ({ node, ...props }) => <li {...props} />,
                a: ({ node, ...props }) => (
                  <a
                    className="underline underline-offset-2"
                    target="_blank"
                    rel="noopener noreferrer"
                    {...props}
                  />
                ),
                blockquote: ({ node, ...props }) => (
                  <blockquote
                    className="border-l-2 border-border pl-3 text-muted-foreground"
                    {...props}
                  />
                ),
                hr: ({ node, ...props }) => (
                  <hr className="border-border" {...props} />
                ),
                code: ({ node, ...props }) => (
                  <code
                    className="rounded bg-muted px-1 py-0.5 font-mono text-xs"
                    {...props}
                  />
                ),
                pre: ({ node, ...props }) => (
                  <pre
                    className="overflow-x-auto rounded-lg bg-muted p-3 [&>code]:bg-transparent [&>code]:p-0"
                    {...props}
                  />
                ),
              }}
            >
              {message.content}
            </Markdown>
          </div>
        )}
      </div>
    </li>
  )
}