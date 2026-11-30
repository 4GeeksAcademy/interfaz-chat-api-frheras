import { ChatHeader } from '@/components/chat/chat-header'
import { Composer } from '@/components/chat/composer'
import type { ChatViewState } from '@/components/chat/data'
import { MessageList } from '@/components/chat/message-list'
import { StateSwitcher } from '@/components/chat/state-switcher'
import { UsagePanel } from '@/components/chat/usage-panel'

const validStates: ChatViewState[] = ['datos', 'cargando', 'error']

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>
}) {
  const { estado } = await searchParams
  const state = validStates.find((s) => s === estado) ?? 'datos'

  return (
    <div className="flex h-dvh flex-col bg-background">
      <StateSwitcher current={state} />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <UsagePanel />
        <main className="flex min-h-0 flex-1 flex-col lg:order-1">
          <ChatHeader />
          <MessageList state={state} />
          <Composer state={state} />
        </main>
      </div>
    </div>
  )
}
