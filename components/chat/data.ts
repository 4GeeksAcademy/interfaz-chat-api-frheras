export type ChatViewState = 'datos' | 'cargando' | 'error'

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  time: string
}

export const conversation: ChatMessage[] = [
  {
    id: 'm1',
    role: 'user',
    content:
      'Hola Argos, ¿puedes explicarme qué diferencia hay entre un token de prompt y uno de completado?',
    time: '10:02',
  },
  {
    id: 'm2',
    role: 'assistant',
    content:
      'Claro. Los tokens de prompt son todo lo que envías al modelo: tu pregunta, las instrucciones y el historial previo. Los tokens de completado son los que el modelo genera como respuesta. Ambos cuentan para el consumo total.',
    time: '10:02',
  },
  {
    id: 'm3',
    role: 'user',
    content: '¿Y por qué el historial hace crecer los tokens de prompt en cada turno?',
    time: '10:03',
  },
  {
    id: 'm4',
    role: 'assistant',
    content:
      'Porque el modelo no recuerda nada entre llamadas: en cada turno se reenvía la conversación anterior para dar contexto. Por eso, cuanto más larga es la charla, más tokens de prompt se acumulan, aunque tu último mensaje sea corto.',
    time: '10:03',
  },
  {
    id: 'm5',
    role: 'user',
    content: 'Entendido. ¿Cómo puedo reducir ese consumo sin perder contexto importante?',
    time: '10:05',
  },
  {
    id: 'm6',
    role: 'assistant',
    content:
      'Tres ideas prácticas: resume los turnos antiguos en un párrafo, elimina mensajes que ya no aportan y mantén las instrucciones del sistema breves. Así conservas lo esencial y pagas menos por cada respuesta.',
    time: '10:05',
  },
]

export const pendingUserMessage: ChatMessage = {
  id: 'm7',
  role: 'user',
  content: '¿Puedes darme un ejemplo de cómo se vería un resumen de un turno antiguo?',
  time: '10:07',
}

export const usage = {
  promptTokens: 1284,
  completionTokens: 936,
  totalTokens: 2220,
  lastResponseSeconds: 2.4,
}
