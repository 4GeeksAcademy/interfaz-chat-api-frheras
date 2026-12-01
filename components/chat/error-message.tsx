import { RotateCcw, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ArgosAvatar } from './argos-avatar'

export function ErrorMessage({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <li className="flex gap-3">
      <ArgosAvatar />
      <div className="flex max-w-[85%] flex-col gap-1 sm:max-w-[75%]">
        <span className="text-xs text-muted-foreground">Argos</span>
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl rounded-tl-sm border border-destructive/40 bg-destructive/10 px-4 py-3"
        >
          <div className="flex items-start gap-2.5">
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-destructive"
            />
            <div className="flex flex-col gap-1 text-sm">
              <p className="font-medium text-foreground">
                No pude generar una respuesta
              </p>
              <p className="leading-relaxed text-muted-foreground text-pretty">
                {message}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            onClick={onRetry}
          >
            <RotateCcw aria-hidden="true" />
            Reintentar
          </Button>
        </div>
      </div>
    </li>
  )
}