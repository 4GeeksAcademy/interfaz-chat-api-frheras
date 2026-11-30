import { ArrowDown, ArrowUp, Sigma, Timer, type LucideIcon } from 'lucide-react'
import { usage } from './data'

const numberFormat = new Intl.NumberFormat('es-ES', { useGrouping: 'always' })

type Metric = {
  label: string
  value: string
  hint: string
  icon: LucideIcon
}

const metrics: Metric[] = [
  {
    label: 'Tokens de prompt',
    value: numberFormat.format(usage.promptTokens),
    hint: 'Acumulados',
    icon: ArrowUp,
  },
  {
    label: 'Tokens de completado',
    value: numberFormat.format(usage.completionTokens),
    hint: 'Acumulados',
    icon: ArrowDown,
  },
  {
    label: 'Total de tokens',
    value: numberFormat.format(usage.totalTokens),
    hint: 'Prompt + completado',
    icon: Sigma,
  },
  {
    label: 'Tiempo de respuesta',
    value: `${usage.lastResponseSeconds.toLocaleString('es-ES', { minimumFractionDigits: 1 })} s`,
    hint: 'Última respuesta',
    icon: Timer,
  },
]

export function UsagePanel() {
  return (
    <aside
      aria-labelledby="uso-titulo"
      className="border-b border-border bg-muted/40 px-4 py-3 lg:order-2 lg:w-80 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-l lg:px-5 lg:py-6"
    >
      <h2
        id="uso-titulo"
        className="mb-3 hidden text-xs font-semibold lg:block tracking-wide text-muted-foreground uppercase"
      >
        Uso de la conversación
      </h2>
      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-3">
        {metrics.map(({ label, value, hint, icon: Icon }) => (
          <div
            key={label}
            className="flex flex-col gap-1 rounded-xl border border-border bg-card p-2.5 lg:p-4"
          >
            <dt className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon aria-hidden="true" className="size-3.5" />
              {label}
            </dt>
            <dd className="text-lg font-semibold tabular-nums text-foreground lg:text-2xl">
              {value}
            </dd>
            <dd className="hidden text-xs text-muted-foreground lg:block">{hint}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
