import { SendHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ComposerProps = {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  disabled: boolean
}

export function Composer({ value, onChange, onSend, disabled }: ComposerProps) {
  return (
    <div className="border-t border-border bg-background px-4 py-3 sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl items-end gap-2">
        <label htmlFor="mensaje" className="sr-only">
          Escribe tu mensaje para Argos
        </label>
        <textarea
          id="mensaje"
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              onSend()
            }
          }}
          placeholder="Escribe un mensaje para Argos…"
          className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border border-input bg-card px-4 py-2.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
        />
        <Button
          type="button"
          size="lg"
          onClick={onSend}
          className="h-11 rounded-xl px-4"
        >
          <SendHorizontal aria-hidden="true" />
          Enviar
        </Button>
      </div>
    </div>
  )
}