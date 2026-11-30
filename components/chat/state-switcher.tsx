import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { ChatViewState } from './data'

const options: { value: ChatViewState; label: string }[] = [
  { value: 'datos', label: 'Con datos' },
  { value: 'cargando', label: 'Cargando' },
  { value: 'error', label: 'Error' },
]

export function StateSwitcher({ current }: { current: ChatViewState }) {
  return (
    <nav
      aria-label="Cambiar estado de la vista"
      className="flex items-center justify-center gap-3 border-b border-border bg-muted px-4 py-2"
    >
      <span className="hidden text-xs text-muted-foreground sm:inline">
        Estado de la vista
      </span>
      <ul className="flex items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border">
        {options.map((option) => {
          const active = option.value === current
          return (
            <li key={option.value}>
              <Link
                href={`/?estado=${option.value}`}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'block rounded-md px-3 py-1 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {option.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
