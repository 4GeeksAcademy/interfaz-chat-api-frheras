import { ArgosAvatar } from './argos-avatar'

export function ThinkingIndicator() {
  return (
    <li className="flex gap-3">
      <ArgosAvatar />
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Argos</span>
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-2.5 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3 text-sm text-muted-foreground"
        >
          <span aria-hidden="true" className="flex items-center gap-1">
            <span className="size-1.5 animate-bounce rounded-full bg-accent-argos [animation-delay:-0.3s] motion-reduce:animate-none" />
            <span className="size-1.5 animate-bounce rounded-full bg-accent-argos [animation-delay:-0.15s] motion-reduce:animate-none" />
            <span className="size-1.5 animate-bounce rounded-full bg-accent-argos motion-reduce:animate-none" />
          </span>
          pensando…
        </div>
      </div>
    </li>
  )
}
