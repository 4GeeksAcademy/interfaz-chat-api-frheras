import { Eye } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ArgosAvatar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-argos text-accent-argos-foreground',
        className,
      )}
    >
      <Eye className="size-4" />
    </span>
  )
}
