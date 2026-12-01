export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  time: string
}