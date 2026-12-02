import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ArgosAvatar } from './argos-avatar'

type ChatHeaderProps = {
  onClear: () => void
  disabled: boolean
}

export function ChatHeader({ onClear, disabled }: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <ArgosAvatar className="size-9" />
        <div className="flex flex-col">
          <h1 className="text-sm font-semibold leading-tight text-foreground">
            Argos
          </h1>
          <p className="text-xs text-muted-foreground">Asistente de chat</p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClear}
        disabled={disabled}
      >
        <Trash2 aria-hidden="true" />
        Borrar conversación
      </Button>
    </header>
  )
}