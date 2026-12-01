# Spec: Habla con la Máquina

## 1. Qué se construye
Prototipo de interfaz de chat en React/Next.js (TypeScript) que se comunica con un modelo de lenguaje a través de la API de Groq, haciendo visibles y medibles los datos de la conversación (consumo de tokens y métricas).

## 2. Configuración
- Modelo: `qwen/qwen3.8-27b` (configurado en un único lugar: `lib/config.ts`, junto con la URL del endpoint).
- Endpoint: `https://api.groq.com/openai/v1/chat/completions`
- Llamada con `fetch`, sin SDK ni librerías de envoltorio.
- Cabeceras en cada petición: `Authorization: Bearer <API Key>` y `Content-Type: application/json`.
- API Key en `.env` (`NEXT_PUBLIC_GROQ_API_KEY`), nunca en el código ni en GitHub.

## 3. Los datos de la aplicación
| Dato | De dónde viene |
|---|---|
| Lista de mensajes | Los produce el usuario y la IA |
| Texto que el usuario está escribiendo | El usuario |
| Si se está esperando respuesta | Estado de la petición |
| Error (si lo hay) | Respuesta de la API o fallo de red |
| Tokens de prompt acumulados | Objeto `usage` de cada respuesta |
| Tokens de completado acumulados | Objeto `usage` de cada respuesta |
| Total de tokens acumulados | Objeto `usage` de cada respuesta |
| Métrica de la última respuesta (tiempo de respuesta) | `usage.total_time` de la respuesta |

## 4. Dónde se ejecuta cada cosa
- La llamada a la API sale desde el navegador.
- Dónde vive el estado: en un único Client Component principal (`components/chat/chat-app.tsx`), que lo pasa a sus hijos. No se usa Context API porque todos los datos se usan en una sola pantalla. El selector de estados por URL de v0 era solo una demo y se eliminó en la Fase 5.

## 5. Qué ve el usuario en cada estado
- **Cargando:** indicador "pensando…" y botón de enviar deshabilitado.
- **Con datos:** historial con mensajes del usuario y de la IA visualmente diferenciados, y panel con tokens acumulados y métrica adicional.
- **Error:** mensaje claro y legible, sin detalles técnicos, con botón "Reintentar". Mensajes distintos según el caso: clave rechazada (401), demasiadas peticiones (429), fallo del servidor (5xx), sin conexión y error inesperado.

## 6. Qué sobrevive a una recarga
- La conversación (se guarda en `localStorage`).
- Los tokens acumulados (decidido: se guardan junto con la conversación).
- Métricas de la última respuesta (decidido: se guardan junto con la conversación).
- El mensaje de error no se guarda: no sobrevive a una recarga.
- "Borrar conversación" vacía los mensajes, pone a cero los tokens y limpia `localStorage`.

## 7. Decisiones tomadas en la Fase 3
- Métrica adicional elegida: tiempo de respuesta (`usage.total_time`), de la última respuesta. Unidad: la API no la indica; se asume segundos (por confirmar con la documentación de Groq).
- Texto de la IA: se muestra `choices[0].message.content` sin modificar. En dos pruebas no apareció razonamiento separado ni campos extra en `message`.
- Mensaje vacío: no se envía nada (decidido en la Fase 5).
- Formato de las respuestas: texto plano en la Fase 5. Renderizar Markdown queda como mejora opcional al final.
- Envío de mensajes: con el botón "Enviar" o con Enter (Shift+Enter inserta un salto de línea). La hora de cada mensaje (HH:MM) se genera al crearlo.

## 8. Decisiones tomadas en la Fase 6
- "Reintentar" reenvía el historial actual a la API, sin duplicar el mensaje del usuario.
- Mientras se espera respuesta, se ignora cualquier envío nuevo (botón y Enter).
- El aviso de error desaparece al enviar otro mensaje o al pulsar "Reintentar".

## 9. Criterios de aceptación
- [ ] La API de Groq se llama con `fetch` incluyendo `Authorization: Bearer` y `Content-Type: application/json` en cada petición.
- [ ] El historial completo de la conversación se envía en cada llamada.
- [ ] La promesa se gestiona con `async/await` y se muestra un estado de carga mientras se espera.
- [ ] Los errores de la API se capturan y se muestran como mensajes comprensibles, sin fallos silenciosos ni errores técnicos en pantalla.
- [ ] `useState` gestiona los mensajes, el estado de carga y las métricas.
- [ ] `useEffect` carga y sincroniza el historial desde `localStorage`.
- [ ] Los tokens del objeto `usage` se acumulan y muestran correctamente en toda la sesión.
- [ ] La conversación persiste tras una recarga y puede borrarse manualmente.
- [ ] Al menos una métrica adicional además del conteo de tokens es visible en la interfaz.